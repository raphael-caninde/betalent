import { randomUUID } from 'node:crypto'
import type { Flows, StepSchema } from '@clickmax/flows-elements'
import { type CrmKyselyDb, CrmQueries } from '@clickmax/models/crm'
import type { EventsKyselyDb } from '@clickmax/models/events'
import type { FlowsKyselyDb } from '@clickmax/models/flows'
import { httpErrors } from '@fastify/sensible'

import type { Redis } from 'ioredis'
import { type Selectable, sql } from 'kysely'
import { jsonObjectFrom } from 'kysely/helpers/postgres'
import { QueueDispatcher } from '../queue/dispatcher.js'
import { QueueScheduler } from '../queue/scheduler.js'
import { batchAccumulate } from '../util/array.js'
import type { ConfigurationSchema } from '../util/configuration.js'
import { type ActivateFlow, assertType, type EngineLogger } from '../util/types.js'
import type { EditFlowSchema } from './models.js'
import { EventScourer } from './scourer.js'
import {
  canActiveFlow,
  canArchiveFlow,
  canCloseFlow,
  canEditFlow,
  isLockedFlow,
  prepareStepsToInsert,
} from './util.js'

export class FlowEngine {
  readonly #eventScourer: EventScourer
  readonly #queueScheduler: QueueScheduler
  readonly #queueDispatcher: QueueDispatcher

  constructor(
    private readonly flowsDb: FlowsKyselyDb,
    private readonly crmDb: CrmKyselyDb,
    private readonly config: ConfigurationSchema,
    private readonly logger: EngineLogger,

    eventsDb: EventsKyselyDb,
    connection: Redis,

    // Repetir o queue dispatcher entre engines/workers reduz a quantidade de conexões abertas
    customQueueDispatcher = new QueueDispatcher(config, connection, logger),
    customQueueScheduler = new QueueScheduler(
      config,
      connection,
      logger,
      this.#activateScheduledFlow,
    ),
  ) {
    this.logger = this.logger.child({ name: 'FlowEngine' })

    this.#eventScourer = new EventScourer(
      flowsDb,
      config,
      eventsDb,
      logger,
      this.#createInstanceForEvent,
    )

    this.#queueDispatcher = customQueueDispatcher
    this.#queueScheduler = customQueueScheduler
    this.#queueScheduler.startScheduledFlow = this.#activateScheduledFlow
  }

  /**
   * Ativa um flow, ouvindo pelo seus triggers e dando inicio para as steps
   */
  async activateFlow(flow: ActivateFlow): Promise<void> {
    if (!canActiveFlow(flow.mode)) {
      throw httpErrors.expectationFailed('Flow must be in draft mode to be activated')
    }

    if (isLockedFlow(flow.modeMeta)) {
      throw httpErrors.expectationFailed('Flow is locked')
    }

    if (flow.startStep.type !== 'trigger') {
      throw httpErrors.expectationFailed('Flow start step must be a trigger')
    }

    switch (flow.startStep.input.type) {
      // Apenas ativa o flow para que possa ser buscado na query do scourer
      case 'telegram':
      case 'whatsapp':
      case 'event':
        await this.flowsDb
          .updateTable('Flows')
          .set('mode', 'active')
          .set('updatedAt', new Date())
          .where('id', '=', flow.id)
          .executeTakeFirstOrThrow()

        break

      // Coloca o flow ativo em uma fila dedicada para ser ativado no futuro
      case 'scheduled': {
        const jobId = await this.#queueScheduler.scheduleFlow(
          flow,
          new Date(flow.startStep.input.date),
        )

        // Caso este flow atualizar a data de agendamento, este id tem que ser
        // usado para cancelar o job
        await this.flowsDb
          .updateTable('Flows')
          .set('scheduledJobId', jobId)
          .set('updatedAt', new Date())
          .set('mode', 'scheduled')
          .set('modeMeta', null)
          .where('id', '=', flow.id)
          .executeTakeFirstOrThrow()

        break
      }

      case 'manual': {
        await this.#startFlowForList(flow)
        break
      }

      default:
        assertType<typeof flow.startStep.input, never>(true)
        throw httpErrors.expectationFailed(`Invalid step type of ${flow.startStep.type}`)
    }
  }

  /**
   * Resume uma instancia de fluxo que estava pausada após a execução de um step
   * que necessitava de interação humana.
   *
   * @returns true se a instancia foi resumida com sucesso, false se a instancia
   * já estava ativa e nada foi feito
   */
  async resumeInstanceExecution(
    instanceId: string,
    nextTargetKey?: string,
    stateToMerge?: Partial<KyselyTypes.FlowsInstanceState>,
  ) {
    const query = await this.flowsDb
      .selectFrom('FlowInstances')
      .innerJoin('Flows', 'FlowInstances.flowId', 'Flows.id')
      .innerJoin('FlowsStep', 'FlowInstances.positionId', 'FlowsStep.id')
      .select([
        'FlowInstances.state',
        'FlowInstances.jobId',
        'FlowInstances.status',
        'FlowsStep.target',
        'FlowsStep.type',
        'Flows.name',
        'Flows.id',
      ])
      .where('FlowInstances.id', '=', instanceId)
      .executeTakeFirstOrThrow()

    // Este valor é definido pelo controlador de trabalho após a execução de uma
    // etapa usar um URL de retorno de chamada
    if (
      query.status !== 'scheduled' && // timeout step
      query.status !== 'pending' // any other step
    ) {
      throw httpErrors.preconditionRequired('Instance is not waiting for human interaction')
    }

    let target = query.target

    if (typeof target !== 'string') {
      if (target === null) {
        throw httpErrors.badRequest('Cannot resume a instance in the last step')
      }

      if (!nextTargetKey) {
        switch (query.type) {
          // Steps de timeout só tem dois targets (true para estourou e false para não),
          // logo podemos escolher manualmente caso o nextTargetKey não foi fornecido.
          case 'timeout':
            nextTargetKey = 'false'
            break

          //@ts-expect-error - intentional fallthrough
          // biome-ignore lint/suspicious/noFallthroughSwitchClause: intentional fallthrough
          case 'send_message':
            if (target.default) {
              nextTargetKey = 'default'
              break
            }

          default:
            throw httpErrors.badRequest(
              'nextTargetKey is required when step target has multiple options',
            )
        }
      }

      target = target[nextTargetKey]!

      if (!target) {
        throw httpErrors.expectationFailed('Provided target key not found in step target')
      }
    }

    // Cancela o job agendado previamente
    if (query.status === 'scheduled') {
      if (!query.jobId) {
        throw httpErrors.internalServerError('Job id not found')
      }

      const job = await this.#queueDispatcher.getJobById(query.jobId)

      // Se não houver um job ou o job estiver ativo, isso significa que a cláusula
      // timeout já começou a ser executada, uma race condition rara, mas possível.
      // Logo, podemos simplesmente ignorar esse tempo limite e como o usuário
      // está ativo agora, esperar ele mandar a mensagem de novo.
      if (!job || (await job.isActive())) {
        return false
      }

      const foundIndex = job.data.instanceIds.indexOf(instanceId)

      if (foundIndex === -1) {
        throw httpErrors.internalServerError('Instance id not found in job')
      }

      // Mutação do array original para melhorar a performance
      job.data.instanceIds.splice(foundIndex, 1)

      if (job.data.instanceIds.length === 0) {
        await job.remove()
      } else {
        await job.updateData(job.data)
      }
    }

    const jobId = randomUUID()

    await this.flowsDb
      .updateTable('FlowInstances')
      .set('jobId', jobId)
      .set('updatedAt', new Date())
      .where('id', '=', instanceId)
      .$if(!!stateToMerge, (eb) => eb.set('state', sql`state || ${stateToMerge}`))
      .execute()

    // Steps que precisam de interação humana são as que tecnicamente vão fazer
    // o split de um job com N instances para apenas um job com uma instance,
    // uma vez que a interação humana vai acontecer de tempos em tempos.
    await this.#queueDispatcher.enqueueJobs(
      this.#queueDispatcher.createJobForInstances(
        query.name,
        query.id,
        target,
        [instanceId],
        jobId,
      ),
    )

    return true
  }

  /**
   * Remove um flow da schedule de ser executado para poder ser editável novamente
   */
  async descheduleFlow(flow: Pick<Selectable<Flows>, 'mode' | 'scheduledJobId'>) {
    if (!canEditFlow(flow.mode)) {
      throw httpErrors.expectationFailed('Flow cannot be descheduled')
    }

    if (!flow.scheduledJobId) {
      return
    }

    await this.#queueScheduler.descheduleFlow(flow.scheduledJobId)
  }

  /**
   * Fecha um flow, impedindo ele de receber novas instancias, porém não faz nada com as instancias atuais
   */
  async closeFlow(flow: Pick<Selectable<Flows>, 'mode' | 'modeMeta' | 'id'>) {
    if (!canCloseFlow(flow.mode)) {
      throw httpErrors.expectationFailed('Flow must be in active mode to be closed')
    }

    return this.flowsDb
      .updateTable('Flows')
      .set('mode', 'closed')
      .set('updatedAt', new Date())
      .where('id', '=', flow.id)
      .returningAll()
      .executeTakeFirstOrThrow()
  }

  /**
   * Arquiva um flow, impedindo ele de receber novas instancias e cancelando todas as instancias atuais
   */
  async archiveFlow(flow: Pick<Selectable<Flows>, 'mode' | 'modeMeta' | 'id'>) {
    if (!canArchiveFlow(flow.mode)) {
      throw httpErrors.expectationFailed('Flow must be in active mode to be archived')
    }

    const archivedFlow = await this.flowsDb
      .updateTable('Flows')
      .set('mode', 'archived')
      .set('updatedAt', new Date())
      .set('shareId', null)
      .where('id', '=', flow.id)
      .returningAll()
      .executeTakeFirstOrThrow()

    // cancela todos os flow instances que estavam na queue de processamento
    // as instances que estão em processamento vão ser canceladas no final da execução
    // do worker
    for await (const removedInstanceIds of this.#queueDispatcher.removeJobs(flow.id)) {
      await this.flowsDb
        .updateTable('FlowInstances')
        .where('id', 'in', removedInstanceIds)
        .set('status', 'canceled')
        .set('updatedAt', new Date())
        .set('jobId', null)
        .execute()
    }

    return archivedFlow
  }

  /**
   * Edita um flow e faz o reschedule caso necessário
   */
  async editFlow(
    originalFlow: Pick<Selectable<Flows>, 'mode' | 'scheduledJobId' | 'startStepId'>,
    { steps: newSteps, startStepId, ...edf }: EditFlowSchema,
    flowId: string,
    ownerId: string,
  ) {
    if (!canEditFlow(originalFlow.mode)) {
      throw httpErrors.preconditionFailed('Cannot edit an active flow')
    }

    let [updatedFlow] = await Promise.all([
      this.flowsDb
        .updateTable('Flows')
        .where('id', '=', flowId)
        .where('ownerId', '=', ownerId)
        .set({
          ...edf,
          updatedAt: new Date(),
          // Para podermos deletar as steps
          startStepId: null,
          // Volta para draft o possível flow agendado
          mode: 'draft',
          scheduledJobId: null,
        })
        .returningAll()
        .executeTakeFirstOrThrow(),

      // Desagenda o flow caso seja scheduled
      originalFlow.scheduledJobId && this.descheduleFlow(originalFlow),
    ])

    // Deleta as steps antigas e cria as novas
    await this.flowsDb.deleteFrom('FlowsStep').where('flowId', '=', flowId).execute()

    const insertedSteps = newSteps.length
      ? await this.flowsDb
          .insertInto('FlowsStep')
          .returningAll()
          .values(prepareStepsToInsert(newSteps, flowId))
          .execute()
      : []

    // Atualiza o startStepId
    if (startStepId) {
      updatedFlow = await this.flowsDb
        .updateTable('Flows')
        .where('id', '=', flowId)
        .set('startStepId', startStepId)
        .returningAll()
        .executeTakeFirstOrThrow()
    }

    // Reagenda o flow caso continuou sendo scheduled
    if (originalFlow.scheduledJobId) {
      const startStep = insertedSteps.find((s) => s.id === updatedFlow.startStepId) as
        | StepSchema
        | undefined

      // Reative o scheduled caso continuar scheduled
      if (
        startStep &&
        // trigger scheduled
        startStep.type === 'trigger' &&
        startStep.input.type === 'scheduled'
      ) {
        await this.activateFlow({
          id: updatedFlow.id,
          mode: updatedFlow.mode,
          name: updatedFlow.name,
          modeMeta: updatedFlow.modeMeta,
          ownerId: updatedFlow.ownerId,
          startStep,
        })

        updatedFlow = await this.flowsDb
          .selectFrom('Flows')
          .where('id', '=', flowId)
          .selectAll()
          .executeTakeFirstOrThrow()
      }
    }

    return {
      flow: updatedFlow,
      steps: insertedSteps,
    }
  }

  /**
   * Inicia um flow (manual ou scheduled) para uma lista de leads
   */
  async #startFlowForList(flow: ActivateFlow) {
    if (!('listId' in flow.startStep.input)) {
      throw httpErrors.expectationFailed('Flow start step input must have a listId')
    }

    const list = await this.crmDb
      .selectFrom('Lists')
      .select('filter')
      .where('id', '=', flow.startStep.input.listId)
      .where('ownerId', '=', flow.ownerId)
      .executeTakeFirstOrThrow()

    const leadsStream = CrmQueries.streamLeadIdsInLists(this.crmDb, [list], flow.ownerId)

    // Ativa o flow
    await this.flowsDb
      .updateTable('Flows')
      .set('mode', 'active')
      .set('modeMeta', null)
      // Remove o possível Id do job agendado
      .set('scheduledJobId', null)
      .where('id', '=', flow.id)
      .set('updatedAt', new Date())
      .executeTakeFirstOrThrow()

    const jobs = await batchAccumulate(
      leadsStream,
      this.config.CLICKMAX_FLOWS_INSTANCES_PER_STEP,
      async (leads) => {
        const jobId = randomUUID()

        const instances = await this.flowsDb
          .insertInto('FlowInstances')
          .values(
            leads.map(({ id }) => ({
              status: 'queued',
              flowId: flow.id,
              state: { leadId: id },
              jobId,
              ownerId: flow.ownerId,
              // Entre a instancia ser criada e ter sua primeira execução, será
              // a única vez que este campo terá um id de step que não começou
              // a ser executado ainda
              positionId: flow.startStep.id,
            })),
          )
          .returning('id')
          .execute()

        return this.#queueDispatcher.createJobForInstances(
          flow.name,
          flow.id,
          flow.startStep.id,
          instances.map((i) => i.id),
          jobId,
        )
      },
    )

    // Lista vazia
    if (jobs.length === 0) {
      // TODO: Mudar para finalizado
      throw httpErrors.expectationFailed('No leads found in list')
    }

    // Enfileira todas as instancias criadas.
    //
    // Em caso de scheduled flow, todos os leads que entram na lista
    // posteriormente da ativação devem ser ignorados, logo podemos fazer
    // todos os agendamentos dos leads que estão AGORA na lista
    await this.#queueDispatcher.enqueueJobs(jobs)
  }

  #activateScheduledFlow = async (flowId: string) => {
    const flow = await this.flowsDb
      .selectFrom('Flows')
      .where('id', '=', flowId)
      .select(['Flows.name', 'Flows.id', 'Flows.modeMeta', 'Flows.mode', 'Flows.ownerId'])
      .select((eb) =>
        jsonObjectFrom(
          eb
            .selectFrom('FlowsStep')
            .whereRef('Flows.startStepId', '=', 'FlowsStep.id')
            .selectAll('FlowsStep')
            .limit(1),
        )
          .$castTo<StepSchema>()
          .as('startStep'),
      )
      .executeTakeFirstOrThrow()

    if (!canActiveFlow(flow.mode)) {
      throw httpErrors.expectationFailed('Flow must be in draft mode to be activated')
    }

    if (isLockedFlow(flow.modeMeta)) {
      throw httpErrors.expectationFailed('Flow is locked')
    }

    if (flow.startStep === null) {
      throw httpErrors.expectationFailed('Flow start step not found')
    }

    if (flow.startStep.type !== 'trigger') {
      throw httpErrors.expectationFailed('Flow start step must be a trigger')
    }

    await this.#startFlowForList(flow)
  }

  #createInstanceForEvent = async (
    flowId: string,
    flowName: string,
    ownerId: string,
    triggerStepId: string,
    payload: any,
  ) => {
    const jobId = randomUUID()

    const instance = await this.flowsDb
      .insertInto('FlowInstances')
      .values({
        status: 'queued',
        flowId: flowId,
        state: payload,
        jobId,
        ownerId,
        // Entre a instancia ser criada e ter sua primeira execução, será
        // a única vez que este campo terá um id de step que não começou
        // a ser executado ainda
        positionId: triggerStepId,
      })
      .returning('id')
      .executeTakeFirstOrThrow()

    const job = this.#queueDispatcher.createJobForInstances(
      flowName,
      flowId,
      triggerStepId,
      [instance.id],
      jobId,
    )

    await this.#queueDispatcher.enqueueJobs(job)
  }

  /**
   * Retorna as filas de execução e de agendamento
   */
  getQueues() {
    return {
      instances: this.#queueDispatcher.instanceQueue,
      scheduler: this.#queueScheduler.schedulerQueue,
    }
  }

  async [Symbol.asyncDispose]() {
    await this.#eventScourer[Symbol.asyncDispose]()
    await this.#queueScheduler[Symbol.asyncDispose]()
    await this.#queueDispatcher[Symbol.asyncDispose]()
  }

  // test stuff

  /** @internal */
  getEventScourer() {
    return this.#eventScourer
  }
}
