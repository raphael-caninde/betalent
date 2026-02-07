import EventEmitter, { on } from 'node:events'
import type { StepSchema } from '@clickmax/flows-elements'
import type { CrmKyselyDb } from '@clickmax/models/crm'
import type { FlowsKyselyDb } from '@clickmax/models/flows'
import { DelayedError, UnrecoverableError, Worker } from 'bullmq'
import type { Redis } from 'ioredis'
import { sql } from 'kysely'
import { t } from 'try'
import { QueueDispatcher } from '../queue/dispatcher.js'
import { handleStep } from '../steps/base.js'
import { type ConfigurationSchema, INSTANCES_QUEUE_NAME } from '../util/configuration.js'
import { JobError } from '../util/error.js'
import { InstancesToMergeStateMap, InstancesToScheduleMap } from '../util/maps.js'
import { countJobs, roundToTwo } from '../util/math.js'
import type {
  FlowInstanceJob,
  FlowInstanceReturnSchema,
  FlowInstanceWorker,
} from '../util/schemas.js'
import { type EngineLogger, type JobToCreate, ProcessorContext } from '../util/types.js'
import type { FlowsDispatcher } from './events.js'

export class FlowWorker {
  readonly #worker: FlowInstanceWorker

  constructor(
    private readonly flowsDb: FlowsKyselyDb,
    private readonly crmDb: CrmKyselyDb,
    private readonly connection: Redis,
    private readonly config: ConfigurationSchema,
    private readonly logger: EngineLogger,
    private readonly eventsDispatcher: FlowsDispatcher,
    private readonly queueDispatcher = new QueueDispatcher(config, connection, logger),
  ) {
    this.logger = this.logger.child({ name: 'Worker' })

    this.#worker = new Worker(INSTANCES_QUEUE_NAME, this.#handleJob, {
      connection: this.connection,
      prefix: this.config.CLICKMAX_REDIS_FLOWS_NAMESPACE,
      concurrency: this.config.CLICKMAX_FLOWS_JOB_CONCURRENCY,
    })

    this.#worker.on('error', (error) => {
      logger.error(error)
    })

    this.#worker.on('ready', () => {
      this.logger.info('FlowWorker is ready')
    })

    this.#worker.on('progress', (job, progress) => {
      logger.debug({ progress, stepId: job.data.stepId }, 'Updating job progress')
    })

    this.#worker.on('failed', (job, error: any) => {
      // Defines some useful information for debugging
      error.stepId = job?.data.stepId
      // logs to register the error
      logger.error(error, 'Fatal error in work processor')
    })
  }

  #handleJob = async (job: FlowInstanceJob) => {
    this.#testEmitter?.emit('job-start', job)

    const logger = this.logger.child({ flowId: job.data.flowId, stepId: job.data.stepId })

    const [ok, error, result] = await t(this.#processJob(job, logger))

    if (!ok) {
      if (job instanceof DelayedError) {
        logger.info({ delay: job.delay }, 'Job got delayed for later processing')
        throw error
      }

      if (
        // Se é a ultima step do retry, defina o status para failed
        job.attemptsMade + 1 >= (job.opts.attempts || 0) ||
        // no more attempts will be made
        error instanceof UnrecoverableError
      ) {
        await this.#handleFailedJob(job, logger, error)
      }

      this.#testEmitter?.emit('error', error)
      throw error
    }

    this.#testEmitter?.emit('job-end', job)

    return result
  }

  async #processJob(job: FlowInstanceJob, log: EngineLogger): Promise<FlowInstanceReturnSchema> {
    if (job.data.instanceIds.length === 0) {
      throw new JobError('No instances to process', { stepId: job.data.stepId })
    }

    const now = Date.now()

    log.info(
      {
        instances: job.data.instanceIds.length,
        attempt: job.attemptsMade || undefined,
      },
      'Processing step',
    )

    const [step] = await Promise.all([
      this.flowsDb
        .selectFrom('FlowsStep')
        .selectAll('FlowsStep')
        .where('id', '=', job.data.stepId)
        .$castTo<StepSchema>()
        .executeTakeFirstOrThrow(() => new JobError('Step not found', { stepId: job.data.stepId })),

      // Atualiza o histórico e posição das instancias apenas quando o step começa a
      // ser processado, evitando que um erro no meio do processamento cause inconsistências
      // no histórico
      this.flowsDb
        .updateTable('FlowInstances')
        .set('history', () => sql`array_append(history, ${job.data.stepId})`)
        .set('positionId', job.data.stepId)
        .set('updatedAt', new Date())
        .where('id', 'in', job.data.instanceIds)
        .execute(),
    ])

    log.debug(
      {
        type: step.type,
        action: step.type === 'action' ? step.action : undefined,
        trigger: step.type === 'trigger' ? step.input.type : undefined,
        message: step.type === 'send_message' ? step.input.type : undefined,
        conditional: step.type === 'conditional' ? step.input.mode : undefined,
      },
      'Loaded step information',
    )

    const finishedInstanceIds: string[] = []
    const haltedInstanceIds: string[] = []
    const instancesToMergeState = new InstancesToMergeStateMap()
    const nextJobs = new InstancesToScheduleMap()

    let count = 0

    const context = new ProcessorContext(
      log,
      this.flowsDb,
      this.crmDb,
      this.config,
      this.eventsDispatcher,
    )

    for await (const result of handleStep(step, job.data.instanceIds, context)) {
      // Atualiza o progresso do job, caso a diferença seja significativa
      const progress = roundToTwo(count++ / job.data.instanceIds.length)

      if (progress !== job.progress) {
        await job.updateProgress(progress * 100)
      }

      // atualiza o state da instancia
      if (result.stateToMerge) {
        instancesToMergeState.set(result.instanceId, result.stateToMerge)
      }

      // Instancias halted só precisam sair tranquilamente da fila e esperar
      // por um evento externo para continuar
      if (result.next === 'halt') {
        haltedInstanceIds.push(result.instanceId)
        continue
      }

      // Se não tem target, então é a ultima step independente do resultado
      if (!step.target) {
        finishedInstanceIds.push(result.instanceId)
        continue
      }

      let nextStepId: string

      // Apenas um possível caminho
      if (typeof step.target === 'string') {
        // Não deveria acontecer pois a tipagem não permite
        if (result.next !== 'continue') {
          throw new JobError('Asked to continue on a non-leaf step', { step, result })
        }

        nextStepId = step.target
      } else {
        // Não deveria acontecer pois a tipagem não permite
        if (result.next === 'continue') {
          throw new JobError('Asked to continue on a non-leaf step', { step, result })
        }

        // Target com mais de uma opção mas a step direcionou para um caminho
        // não definido, logo podemos considerar que a instancia terminou
        if (!step.target[result.next]) {
          finishedInstanceIds.push(result.instanceId)
          continue
        }

        nextStepId = step.target[result.next]!
      }

      nextJobs.setInstances(nextStepId, result.schedule ?? 0, result.instanceId)
    }

    await job.updateProgress(100)

    // finaliza todas as instancias que terminaram
    if (finishedInstanceIds.length > 0) {
      await this.flowsDb
        .updateTable('FlowInstances')
        .set('status', 'finished')
        .set('updatedAt', new Date())
        .set('jobId', null)
        .where('id', 'in', finishedInstanceIds)
        .execute()
    }

    // Junta todos os estados necessários
    for (const [instanceId, stateToMerge] of instancesToMergeState) {
      await this.flowsDb
        .updateTable('FlowInstances')
        .where('id', '=', instanceId)
        .set('updatedAt', new Date())
        .set('state', sql`state || ${stateToMerge}`)
        .execute()
    }

    const flow = await this.flowsDb
      .selectFrom('Flows')
      .where('id', '=', job.data.flowId)
      .select('mode')
      .executeTakeFirstOrThrow(() => new JobError('Flow not found'))

    let jobsToCreate: JobToCreate[] = []
    let toCancel: string[] = []

    // Caso o flow tenha sido cancelado enquanto essa step estava em execução
    // cancela as instances que estavam sendo executados, uma vez que as outras
    // instancias fora de execução já foram canceladas previamente
    if (flow.mode === 'archived') {
      log.info('Flow was archived, canceling instances')

      toCancel = haltedInstanceIds.concat(...nextJobs.getInstanceIds())

      if (toCancel.length > 0) {
        await this.flowsDb
          .updateTable('FlowInstances')
          .set('status', 'canceled')
          .set('updatedAt', new Date())
          .set('jobId', null)
          .where('id', 'in', toCancel)
          .execute()
      }
    } else {
      // atualiza o state de todas as instancias que precisam esperar um evento externo
      if (haltedInstanceIds.length > 0) {
        await this.flowsDb
          .updateTable('FlowInstances')
          .set('status', 'pending')
          .set('updatedAt', new Date())
          .set('jobId', null)
          .where('id', 'in', haltedInstanceIds)
          .execute()
      }

      // Coloca na fila todas as novas instancias que precisam ser executadas
      jobsToCreate = this.queueDispatcher.createJobsFromMap(job.name, job.data.flowId, nextJobs)

      if (jobsToCreate.length > 0) {
        // Atualiza o jobId de todas as instancias que foram colocadas na fila
        await Promise.all(
          jobsToCreate.map((newJob) =>
            this.flowsDb
              .updateTable('FlowInstances')
              .set('jobId', newJob.opts.jobId!)
              .set('updatedAt', new Date())
              .set('status', newJob.opts.delay ? 'scheduled' : 'queued')
              .where('id', 'in', newJob.data.instanceIds)
              .execute(),
          ),
        )

        // Adiciona o job posteriormente para evitar de um outro worker pegar o job
        // antes do update terminar
        await this.queueDispatcher.enqueueJobs(jobsToCreate)
      }
    }

    const archived = await this.#tryArchiveFlow(job.data.flowId, log)

    const result = {
      duration: Date.now() - now,
      finished: finishedInstanceIds.length,
      halted: haltedInstanceIds.length,
      archived,
      canceled: toCancel.length,
      ...countJobs(jobsToCreate),
    }

    log.info(result, 'Step processed')

    return result
  }

  /**
   * Tenta arquivar um flow caso não existam mais instancias ativas
   */
  async #tryArchiveFlow(flowId: string, log: EngineLogger) {
    const flow = await this.flowsDb
      .selectFrom('Flows')
      .innerJoin('FlowsStep', 'FlowsStep.id', 'Flows.startStepId')
      .select((eb) =>
        eb
          .selectFrom('FlowInstances')
          .select((eb) => eb.fn.count('FlowInstances.id').as('activeInstanceCount'))
          .where('FlowInstances.flowId', '=', flowId)
          .where('FlowInstances.status', 'not in', ['canceled', 'failed', 'finished'])
          .as('activeInstanceCount'),
      )
      .select('FlowsStep.triggerEvent')
      .groupBy('FlowsStep.triggerEvent')
      .where('Flows.id', '=', flowId)
      .executeTakeFirst()

    if (
      flow &&
      // nenhuma outra instancia com possibilidade de execução
      Number(flow.activeInstanceCount) === 0 &&
      // Flow não está ouvindo eventos (trigger de lista)
      flow.triggerEvent === null
    ) {
      log.info('Archiving flow as there are no more active instances')

      await this.flowsDb
        .updateTable('Flows')
        .set('mode', 'archived')
        .set('updatedAt', new Date())
        .where('id', '=', flowId)
        .execute()

      return true
    }

    return false
  }

  async #handleFailedJob(job: FlowInstanceJob, log: EngineLogger, error: unknown): Promise<void> {
    const updated = await this.flowsDb
      .updateTable('FlowInstances')
      .set('status', 'failed')
      .set('jobId', null)
      .set('updatedAt', new Date())
      .$if(typeof error === 'object' && error !== null, (eb) =>
        eb.set('error', JSON.stringify(error, Object.getOwnPropertyNames(error))),
      )
      .where('id', 'in', job.data.instanceIds)
      .executeTakeFirstOrThrow(() => new JobError('Failed to update instances status'))

    log.warn(
      { errored: updated.numUpdatedRows },
      'Job failed for all attempts, updated instances status to failed',
    )

    await this.#tryArchiveFlow(job.data.flowId, log)
  }

  async [Symbol.asyncDispose]() {
    await this.#worker.close()
    await this.queueDispatcher[Symbol.asyncDispose]()
  }

  // test stuff

  /**
   * não é definido sempre para evitar que em prod o EventEmitter tenha que
   * cuidar de backpressure quando nem terá eventos sendo consumidos
   *
   * @internal
   */
  #testEmitter?: EventEmitter

  /**
   * Habilita o {@link listen} para ouvir eventos de job
   *
   * @internal
   */
  setupListener() {
    this.#testEmitter = new EventEmitter()
  }

  /** @internal */
  async *listen(mode: 'job-start' | 'job-end') {
    const events = on(this.#testEmitter!, mode) as AsyncIterator<[FlowInstanceJob]>
    const error = on(this.#testEmitter!, 'error')

    let result: IteratorResult<[FlowInstanceJob]>

    do {
      result = await Promise.race([events.next(), error.next().then((err) => Promise.reject(err))])

      if (result.value) {
        yield result.value
      }
    } while (!result.done)
  }
}
