import type { FlowsMode, InstanceStatus, StepSchema } from '@clickmax/flows-elements'
import {
  type CollectedIdsSchema,
  collectIds,
  type StepUserSpecificKeysSchema,
} from '@clickmax/flows-elements'
import {
  canDeleteFlow,
  canTemplateFlow,
  cloneFlow,
  type EditFlowFieldSchema,
  type FlowEngine,
  type ImportFlowsSchema,
  importFlow,
  insertFlow,
  isLockedFlow,
  serializeStep,
  serializeSteps,
} from '@clickmax/flows-engine'
import { assertType } from '@clickmax/flows-engine/dist/util/types.js'
import type { ApiKyselyDb } from '@clickmax/models/api'
import { paginate, paginateToLimitOffset } from '@clickmax/models/base'
import type { CrmKyselyDb } from '@clickmax/models/crm'
import { type FlowsKyselyDb, FlowsSchema } from '@clickmax/models/flows'
import type { HermesKyselyDb } from '@clickmax/models/hermes'
import type { ProductsKyselyDb } from '@clickmax/models/products'
import { httpErrors } from '@fastify/sensible'
import type { FastifyBaseLogger } from 'fastify'
import { sql } from 'kysely'
import { jsonArrayFrom, jsonObjectFrom } from 'kysely/helpers/postgres'
import { Env } from '../util/environment.js'
import { randomString, URL_SAFE_CHARS } from '../util/string.js'
import type {
  CreateFlowSchema,
  FlowsWithStepsSchema,
  ImportSharedFlowSchema,
  ListFlowsResultSchema,
  ListFlowsSchema,
} from './models.js'

if (!FlowsSchema.properties.shareId.maxLength) {
  throw new Error('FlowsSchema.properties.shareId.maxLength is not defined')
}

export class FlowsService {
  constructor(
    private readonly flowsDb: FlowsKyselyDb,
    private readonly apiDb: ApiKyselyDb,
    private readonly crmDb: CrmKyselyDb,
    private readonly hermesDb: HermesKyselyDb,
    private readonly productsDb: ProductsKyselyDb,
  ) {}

  /**
   * Busca um flow por id, use `null` para buscar flows de qualquer dono
   */
  async getFlowById(
    flowId: string | null,
    ownerId: string | null,
    shareId: string | null,
    shareable = false,
  ): Promise<FlowsWithStepsSchema> {
    if (!flowId && !shareId) {
      throw httpErrors.badRequest('Either flowId or shareId must be provided for getFlowById')
    }

    const flow = await this.flowsDb
      .selectFrom('Flows')
      .selectAll('Flows')
      .$if(ownerId !== null, (eb) => eb.where('ownerId', '=', ownerId))
      .$if(flowId !== null, (eb) => eb.where('id', '=', flowId))
      .$if(shareId !== null, (eb) => eb.where('shareId', '=', shareId))
      .$if(shareable, (eb) => eb.where('shareId', 'is not', null))
      .select((eb) =>
        jsonArrayFrom(
          eb.selectFrom('FlowsStep').selectAll().whereRef('FlowsStep.flowId', '=', 'Flows.id'),
        ).as('steps'),
      )
      .orderBy('Flows.createdAt', 'desc')
      .executeTakeFirstOrThrow()

    this.flowsDb.fixInnerSnakeCase(flow, 'steps')

    return {
      ...flow,
      steps: serializeSteps(flow.steps),
    }
  }

  async listFlows(lfs: ListFlowsSchema, ownerId: string, isTemplate: boolean) {
    const { limit, offset } = paginateToLimitOffset(lfs)
    const [tableCount, flows] = await Promise.all([
      this.flowsDb
        .selectFrom('Flows')
        .select((s) => s.fn.countAll<number>().as('count'))

        .$if(isTemplate, (eb) => eb.where('shareId', 'is not', null).where('mode', '=', 'template'))
        .$if(!isTemplate && lfs?.modes?.length > 0, (eb) => eb.where('mode', 'in', lfs.modes))
        .$if(!!lfs.name, (eb) => eb.where('name', 'ilike', `%${lfs.name}%`))
        .$if(!!lfs.projectId, (eb) => eb.where('projectId', '=', lfs.projectId!))
        .$if(!!lfs.category, (eb) => eb.where('category', '=', lfs.category!))
        .where('ownerId', '=', isTemplate ? Env.CLICKMAX_API_OWNER_ID : ownerId)
        .executeTakeFirstOrThrow(),
      this.flowsDb
        .selectFrom('Flows')
        .selectAll('Flows')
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
        .select((eb) =>
          eb
            .selectFrom('FlowInstances')
            .whereRef('FlowInstances.flowId', '=', 'Flows.id')
            .select((eb) => eb.fn.countAll().$castTo<number>().as('instancesCount'))
            .as('instancesCount'),
        )
        .select((eb) =>
          eb
            .selectFrom('FlowInstances')
            .whereRef('FlowInstances.flowId', '=', 'Flows.id')
            .select((eb) =>
              eb.fn.count(sql`state->>'leadId'`).$castTo<number>().distinct().as('contactsCount'),
            )
            .as('contactsCount'),
        )
        .leftJoin('FlowsStep', 'FlowsStep.id', 'Flows.startStepId')
        .$if(isTemplate, (eb) => eb.where('shareId', 'is not', null).where('mode', '=', 'template'))
        .$if(!isTemplate && lfs?.modes?.length > 0, (eb) => eb.where('mode', 'in', lfs.modes))
        .$if(!!lfs.name, (eb) => eb.where('name', 'ilike', `%${lfs.name}%`))
        .$if(!!lfs.projectId, (eb) => eb.where('projectId', '=', lfs.projectId!))
        .$if(!!lfs.category, (eb) => eb.where('category', '=', lfs.category!))
        .where('ownerId', '=', isTemplate ? Env.CLICKMAX_API_OWNER_ID : ownerId)
        .limit(limit)
        .offset(offset)
        .orderBy(lfs.orderBy, lfs.orderByMode)
        .execute(),
    ])

    this.flowsDb.fixInnerSnakeCase(flows, 'startStep')

    for (const flow of flows) {
      if (flow.startStep) {
        serializeStep(flow.startStep)
      }
    }

    return paginate<ListFlowsResultSchema>(flows, tableCount.count, lfs.perPage)
  }

  /**
   * Esse método eventualmente irá precisar de refactor. Diferente do listFlows,
   * basicamente ele vai retornar filtrado pelo ownerId da nossa conta de usuário
   * template
   */
  async editFlowFields(dto: EditFlowFieldSchema, flowId: string, ownerId: string) {
    await this.flowsDb
      .updateTable('Flows')
      .set({ ...dto, ownerId })
      .where('id', '=', flowId)
      .where('ownerId', '=', ownerId)
      .executeTakeFirstOrThrow()

    return true
  }

  async deleteFlow(flowId: string, ownerId: string, engine?: FlowEngine) {
    const flow = await this.flowsDb
      .selectFrom('Flows')
      .select(['mode', 'scheduledJobId'])
      .where('id', '=', flowId)
      .executeTakeFirstOrThrow()

    if (!canDeleteFlow(flow.mode)) {
      return false
    }

    await Promise.all([
      this.flowsDb
        .deleteFrom('Flows')
        .where('id', '=', flowId)
        .where('ownerId', '=', ownerId)
        .execute(),

      // Desagenda o flow caso seja scheduled
      flow.scheduledJobId && engine?.descheduleFlow(flow),
    ])

    return true
  }

  async enableFlowSharing(flowId: string, shareSingle: boolean, ownerId: string) {
    const flow = await this.flowsDb
      .selectFrom('Flows')
      .select('importedId')
      .where('id', '=', flowId)
      .where('ownerId', '=', ownerId)
      .executeTakeFirstOrThrow()

    if (flow.importedId) {
      throw httpErrors.expectationFailed('Cannot share imported flows')
    }

    let shareId: string
    let exists: { id: string } | undefined

    do {
      shareId = randomString(8, URL_SAFE_CHARS)

      exists = await this.flowsDb
        .selectFrom('Flows')
        .select('id')
        .where('shareId', '=', shareId)
        .executeTakeFirst()
    } while (exists)

    // sobrescreve sempre (invalida o link anterior)
    await this.flowsDb
      .updateTable('Flows')
      .set('shareId', shareId)
      .set('shareSingle', shareSingle)
      .where('id', '=', flowId)
      .where('ownerId', '=', ownerId)
      .executeTakeFirstOrThrow()

    return shareId
  }

  async disableFlowSharing(flowId: string, ownerId: string) {
    await this.flowsDb
      .updateTable('Flows')
      .set('shareId', null)
      .set('shareSingle', false)
      .where('id', '=', flowId)
      .where('ownerId', '=', ownerId)
      .executeTakeFirstOrThrow()

    return true
  }

  async getSharedFlow({ flowId, shareId }: ImportSharedFlowSchema) {
    const flow = await this.getFlowById(flowId || null, null, shareId || null, true)

    // Priva esse valor do publico
    flow.shareCount = -1

    return flow
  }

  async getSharedFlowDetails(projectId: string, ownerId: string) {
    const [project, owner] = await Promise.all([
      this.apiDb
        .selectFrom('Projects')
        .where('ownerId', '=', ownerId)
        .where('id', '=', projectId)
        .select(['name', 'imageIconUrl', 'imageCoverUrl'])
        .executeTakeFirstOrThrow(),

      this.apiDb
        .selectFrom('Users')
        .where('id', '=', ownerId)
        .select(['imageUrl', 'firstName', 'lastName'])
        .executeTakeFirstOrThrow(),
    ])

    return { owner, project }
  }

  /**
   * Cria um flow com 0 steps
   */
  async createFlow(cfl: CreateFlowSchema, ownerId: string) {
    return insertFlow(this.flowsDb, { ...cfl, ownerId, steps: [] })
  }

  /**
   * Clona um flow e todas as suas steps
   */
  async cloneFlow(flowId: string, ownerId: string) {
    const originalFlow = await this.getFlowById(flowId, ownerId, null)
    const clonedFlow = cloneFlow(originalFlow, true, originalFlow.ownerId === ownerId)
    return insertFlow(this.flowsDb, clonedFlow)
  }

  /**
   * Importa um novo flow de um usuário qualquer.
   */
  async importSharedFlow(
    dto: ImportSharedFlowSchema,
    data: ImportFlowsSchema,
    ownerId: string,
    log: FastifyBaseLogger | null,
  ) {
    const originalFlow = await this.getSharedFlow(dto)

    if (originalFlow.ownerId === ownerId) {
      throw httpErrors.conflict('Flow is already owned by you')
    }

    const inserted = await insertFlow(this.flowsDb, importFlow(originalFlow, data, ownerId, log))

    // Incrementa o count, e desativa o compartilhamento caso seja single
    await this.flowsDb
      .updateTable('Flows')
      .where('id', '=', originalFlow.id)
      .$if(originalFlow.shareSingle, (eb) => eb.set('shareId', null).set('shareSingle', false))
      .set('shareCount', (eb) => eb('shareCount', '+', 1))
      .execute()

    return inserted
  }

  async loadSharedFlowInformation(
    { flowId, shareId }: ImportSharedFlowSchema,
    log: FastifyBaseLogger | null,
  ) {
    const flow = await this.getFlowById(flowId || null, null, shareId || null)

    if (!flow.shareId) {
      throw httpErrors.notFound('Could not find Flow with the given criteria')
    }

    const source: CollectedIdsSchema = {
      // Nome do dono do flow tbm é necessário
      ownerId: new Set([flow.ownerId]),
    }

    for (const step of flow.steps) {
      collectIds(source, step)
    }

    const information: Promise<{ id: string; name: string }[]>[] = []

    for (const key of Object.keys(source) as StepUserSpecificKeysSchema[]) {
      switch (key) {
        case 'emailSenderSignatureId':
          information.push(
            this.hermesDb
              .selectFrom('EmailSenderSignatures')
              .select(['id', 'emailAddress as name'])
              .where('id', 'in', Array.from(source.emailSenderSignatureId!))
              .execute(),
          )
          break

        case 'flowId':
          information.push(
            this.flowsDb
              .selectFrom('Flows')
              .select(['id', 'name'])
              .where('id', 'in', Array.from(source.flowId!))
              .execute(),
          )
          break

        case 'funnelId':
          information.push(
            this.apiDb
              .selectFrom('Funnels')
              .select(['id', 'name'])
              .where('id', 'in', Array.from(source.funnelId!))
              .execute(),
          )
          break

        case 'listId':
          information.push(
            this.crmDb
              .selectFrom('Lists')
              .select(['id', 'name'])
              .where('id', 'in', Array.from(source.listId!))
              .execute(),
          )
          break

        case 'ownerId':
          information.push(
            this.apiDb
              .selectFrom('Users')
              .select(['id', 'firstName as name'])
              .where('id', 'in', Array.from(source.ownerId!))
              .execute(),
          )
          break

        case 'tagId':
          information.push(
            this.crmDb
              .selectFrom('Tags')
              .select(['id', 'name'])
              .where('id', 'in', Array.from(source.tagId!))
              .execute(),
          )
          break

        case 'telegramBotId':
          information.push(
            this.hermesDb
              .selectFrom('TelegramBot')
              .select(['id', 'username as name'])
              .where('id', 'in', Array.from(source.telegramBotId!))
              .execute(),
          )
          break

        case 'instanceAllocationId':
        case 'whatsappInstanceAllocationId':
          information.push(
            this.hermesDb
              .selectFrom('WhatsAppInstanceAllocations')
              .select(['id', 'phoneNumber as name'])
              .where('id', 'in', Array.from(source[key]!))
              .execute(),
          )
          break

        case 'pageId':
          information.push(
            this.apiDb
              .selectFrom('Pages')
              .select(['id', 'name'])
              .where('id', 'in', Array.from(source.pageId!))
              .execute(),
          )
          break

        case 'projectId':
          information.push(
            this.apiDb
              .selectFrom('Projects')
              .select(['id', 'name'])
              .where('id', 'in', Array.from(source.projectId!))
              .execute(),
          )
          break

        case 'productId':
          information.push(
            this.productsDb
              .selectFrom('Products')
              .select(['id', 'name'])
              .where('id', 'in', Array.from(source.productId!))
              .execute(),
          )
          break

        case 'offerId':
          information.push(
            this.productsDb
              .selectFrom('Offers')
              .select(['id', 'name'])
              .where('id', 'in', Array.from(source.offerId!))
              .execute(),
          )
          break

        case 'responseId':
          // TODO implementar responseId
          log?.error('responseId not implemented')
          break
        default:
          assertType<typeof key, never>(true)
          throw httpErrors.internalServerError('Unexpected key')
      }
    }

    const data = await Promise.all(information)
    return data.flat(1).sort((a, b) => a.name.localeCompare(b.name))
  }

  async makeFlowTemplate(flowId: string, ownerId: string) {
    if (ownerId !== Env.CLICKMAX_API_OWNER_ID) {
      throw httpErrors.forbidden('You do not have permission to create public templates')
    }

    const flow = await this.flowsDb
      .selectFrom('Flows')
      .select(['mode', 'importedId', 'modeMeta'])
      .where('id', '=', flowId)
      .where('ownerId', '=', ownerId)
      .executeTakeFirstOrThrow()

    if (!canTemplateFlow(flow.mode)) {
      throw httpErrors.badRequest('Flow cannot be templated')
    }

    if (flow.importedId) {
      throw httpErrors.badRequest('Flow is already a template')
    }

    if (isLockedFlow(flow.modeMeta)) {
      throw httpErrors.expectationFailed('Flow is locked')
    }

    await this.flowsDb
      .updateTable('Flows')
      .where('id', '=', flowId)
      .set('mode', 'template')
      .set('modeMeta', { locked: true })
      .executeTakeFirstOrThrow()

    return await this.enableFlowSharing(flowId, false, ownerId)
  }

  async getCollectedFlowIds({ flowId, shareId }: ImportSharedFlowSchema) {
    const flow = await this.getFlowById(flowId || null, null, shareId || null)

    if (!flow.shareId) {
      throw httpErrors.notFound('Could not find Flow with the given criteria')
    }

    const source: CollectedIdsSchema = {
      // Nome do dono do flow tbm é necessário
      ownerId: new Set([flow.ownerId]),
    }

    for (const step of flow.steps) {
      collectIds(source, step)
    }

    return Object.keys(source) as StepUserSpecificKeysSchema[]
  }

  async getFlowsDashboardMetrics(ownerId: string) {
    const [flows, executions, whatsapp, domains, emailSenderSignatures] = await Promise.all([
      this.flowsDb
        .selectFrom('Flows')
        .where('ownerId', '=', ownerId)
        .groupBy('Flows.mode')
        .select((s) => s.fn.count('mode').as('count'))
        .select('mode')
        .execute(),

      this.flowsDb
        .selectFrom('FlowInstances')
        .where('ownerId', '=', ownerId)
        .groupBy('status')
        .select((s) => s.fn.count('status').as('count'))
        .select('status')
        .execute(),

      this.hermesDb
        .selectFrom('WhatsAppInstances')
        .innerJoin(
          'WhatsAppInstanceAllocations',
          'WhatsAppInstanceAllocations.instanceId',
          'WhatsAppInstances.id',
        )
        .where('WhatsAppInstances.ownerId', '=', ownerId)
        .where('WhatsAppInstanceAllocations.ownerId', '=', ownerId)
        .where('WhatsAppInstances.finalizedAt', 'is', null)
        .where('WhatsAppInstanceAllocations.finalizedAt', 'is', null)
        .select([
          'WhatsAppInstances.id as instanceId',
          'WhatsAppInstances.createdAt as instanceCreatedAt',
          'WhatsAppInstanceAllocations.id as allocationId',
          'WhatsAppInstanceAllocations.createdAt as allocationCreatedAt',
          'WhatsAppInstanceAllocations.phoneNumber',
        ])
        .execute(),

      this.apiDb
        .selectFrom('Domains')
        .where('ownerId', '=', ownerId)
        .where('postmarkVerified', '=', true)
        .selectAll()
        .execute(),
      this.hermesDb
        .selectFrom('EmailSenderSignatures')
        .where('ownerId', '=', ownerId)
        .selectAll()
        .execute(),
    ])

    return {
      flows: flows.reduce(
        (acc, item) => ({ ...acc, [item.mode]: Number(item.count ?? 0) }),
        {} as Record<FlowsMode, number>,
      ),
      executions: executions.reduce(
        (acc, item) => ({ ...acc, [item.status]: Number(item.count ?? 0) }),
        {} as Record<InstanceStatus, number>,
      ),
      whatsapp,
      domains: domains.map((domain) => {
        const emailSignatures = emailSenderSignatures.filter(
          (signature) => domain.postmarkDomainId === signature.postmarkId,
        )

        return {
          id: domain.id,
          name: domain.name,
          status: domain.status,
          origin: domain.origin,
          postmarkDomainId: domain.postmarkDomainId,
          emailSenderSignatures: emailSignatures.map((signature) => ({
            id: signature.id,
            emailAddress: signature.emailAddress,
            domain: signature.domain,
            name: signature.name,
            confirmed: signature.confirmed,
          })),
        }
      }),
    }
  }
}
