import type { AffiliatesDb, AffiliatesKyselyDb } from '@clickmax/models/affiliates'
import type { ApiKyselyDb } from '@clickmax/models/api'
import type { EditorKyselyDb } from '@clickmax/models/editor'
import type { FlowsKyselyDb } from '@clickmax/models/flows'
import type { FunnelsKyselyDb } from '@clickmax/models/funnels'
import type { StorageS3 } from '@clickmax/storage'
import { httpErrors } from '@fastify/sensible'
import type { Static } from '@sinclair/typebox'
import type { FastifyBaseLogger } from 'fastify'
import type { CaseBuilder, CaseWhenBuilder, ExpressionBuilder } from 'kysely'
import { jsonArrayFrom } from 'kysely/helpers/postgres'
import { nanoid } from 'nanoid'
import type { AffiliationService } from '../affiliations/services.js'
import type { AffiliatesDispatcher } from '../events/index.js'
import type { ProjectAffiliationService } from '../projectAffiliations/services.js'
import { definedInProd } from '../util/assert.js'
import { Env } from '../util/environment.js'
import type {
  CreateOrUpdateConfigBody,
  DuplicatedAssets,
  DuplicatedByConfigResponse,
  FullConfigFromDatabase,
  GetAssetsForSelectionResponse,
  GetFunnelsForSelectionResponse,
} from './models.js'

export class AffiliationConfigService {
  constructor(
    private db: AffiliatesKyselyDb,
    private apiDb: ApiKyselyDb,
    private affiliationService: AffiliationService,
    private s3: StorageS3,
    private funnelsDb: FunnelsKyselyDb,
    private projectAffiliationService: ProjectAffiliationService,
    private flowsDb: FlowsKyselyDb,
    private editorDb: EditorKyselyDb,
    private dispatcher = definedInProd<AffiliatesDispatcher>('dispatcher'),
  ) {}

  private async configPayloadGenerator(dto: CreateOrUpdateConfigBody) {
    const configPayload = {
      pages: dto.config?.pages ?? [],
      funnels: dto.config?.funnels ?? [],
      flows: dto.config?.flows ?? [],
      cloakers: dto.config?.cloakers ?? [],
      assets: dto.config?.assets ?? [],
    }
    return configPayload
  }

  private async handleOffers(
    ownerId: string,
    affiliationConfigId: string,
    offers: { offerId: string; commission: number }[],
    isActive: boolean,
    isGlobalCommissionActive: boolean,
    mainOfferCommission: number,
  ) {
    if (!offers.length) {
      await this.db
        .updateTable('Offers')
        .set({ isActive: false, updatedAt: new Date() })
        .where('Offers.configId', '=', affiliationConfigId)
        .where('Offers.ownerId', '=', ownerId)
        .where('Offers.deletedAt', 'is', null)
        .execute()
      return
    }

    const offerIdsByConfig = (
      await this.db
        .selectFrom('Offers')
        .select(['id'])
        .where('Offers.ownerId', '=', ownerId)
        .where('Offers.deletedAt', 'is', null)
        .execute()
    ).map((o) => o.id)

    const offersToInclude = offers.filter(({ offerId }) => !offerIdsByConfig.includes(offerId))
    if (offersToInclude.length) {
      const insertPromises = offersToInclude.map(({ offerId, commission }) =>
        this.db
          .insertInto('Offers')
          .values({
            id: offerId,
            hash: nanoid(10),
            ownerId,
            commission: isGlobalCommissionActive ? mainOfferCommission : commission,
            configId: affiliationConfigId,
            isActive,
          })
          .executeTakeFirstOrThrow(),
      )
      await Promise.all(insertPromises)
    }

    const searchCommission = (eb: ExpressionBuilder<AffiliatesDb, 'Offers'>) => {
      let caseExpr:
        | CaseBuilder<AffiliatesDb, 'Offers', unknown, never>
        | CaseWhenBuilder<AffiliatesDb, 'Offers', unknown, number> = eb.case()

      for (const offer of offers) {
        caseExpr = caseExpr.when('Offers.id', '=', offer.offerId).then(offer.commission)
      }

      return (caseExpr as CaseWhenBuilder<AffiliatesDb, 'Offers', unknown, number>).else(0).end()
    }

    await this.db
      .updateTable('Offers')
      .set({
        isActive,
        configId: affiliationConfigId,
        commission: isGlobalCommissionActive ? mainOfferCommission : (eb) => searchCommission(eb),
        updatedAt: new Date(),
      })
      .where(
        'Offers.id',
        'in',
        offers.map((o) => o.offerId),
      )
      .where('Offers.deletedAt', 'is', null)
      .executeTakeFirstOrThrow()

    const offersToDeactivate = offerIdsByConfig.filter(
      (offerId) => !offers.some((o) => o.offerId === offerId),
    )
    if (offersToDeactivate.length) {
      const deactivatePromises = offersToDeactivate.map((offerId) =>
        this.db
          .updateTable('Offers')
          .set({ isActive: false, updatedAt: new Date() })
          .where('Offers.id', '=', offerId)
          .where('Offers.ownerId', '=', ownerId)
          .where('Offers.configId', '=', affiliationConfigId)
          .where('Offers.deletedAt', 'is', null)
          .executeTakeFirstOrThrow(),
      )
      await Promise.all(deactivatePromises)
    }
  }

  private async handleConfigUpdate(
    ownerId: string,
    dto: CreateOrUpdateConfigBody,
    configDb: FullConfigFromDatabase,
    log: FastifyBaseLogger | null,
    cookie?: string,
  ) {
    const { projectName, ownerName, email } = await this.apiDb
      .selectFrom('Projects')
      .innerJoin('Users', 'Users.id', 'Projects.ownerId')
      .select([
        'Projects.id as projectId',
        'Projects.name as projectName',
        'Users.firstName as ownerName',
        'Users.email',
      ])
      .where('Projects.id', '=', dto.projectId)
      .where('Projects.ownerId', '=', ownerId)
      .executeTakeFirstOrThrow()

    const updatedConfig = {
      description: dto.description ?? configDb.description,
      about: dto.about ?? configDb.about,
      isActive: dto.isActive,
      isEditableProject: dto.isEditableProject,
      isOnMarketplace: dto.isOnMarketplace,
      config: dto.config ? await this.configPayloadGenerator(dto) : configDb.config,
      tags: dto.tags ?? configDb.tags,
      mainOffer: dto.mainOffer ?? null,
      isManualApproval: dto.isManualApproval,
      isBuyerDataAllowed: dto.isBuyerDataAllowed,
      isNotificationAllowed: dto.isNotificationAllowed,
      isGlobalCommissionActive: dto.isGlobalCommissionActive,
      supportEmail: dto.supportEmail ?? configDb.supportEmail,
      updatedAt: new Date(),
    }
    const affiliationConfig = await this.db
      .updateTable('Configs')
      .set({ ...updatedConfig, status: 'pending' })
      .where('Configs.id', '=', configDb.id)
      .returning([
        'id',
        'hash',
        'description',
        'about',
        'config',
        'isActive',
        'isEditableProject',
        'isOnMarketplace',
        'projectId',
        'ownerId',
        'mainOffer',
        'tags',
        'commissioningRule',
        'thumbnail',
        'isManualApproval',
        'isBuyerDataAllowed',
        'isNotificationAllowed',
        'isGlobalCommissionActive',
        'supportEmail',
        'status',
      ])
      .executeTakeFirstOrThrow()

    if (dto.config?.offers) {
      const mainOfferCommission = dto.config.offers.find(
        (offer) => offer.offerId === dto.mainOffer,
      )?.commission
      await this.handleOffers(
        ownerId,
        configDb.id,
        dto.config.offers,
        updatedConfig.isActive,
        dto.isGlobalCommissionActive,
        mainOfferCommission!,
      )
    }

    if (dto.config?.flows?.length) {
      await this.handleFlowSharingStatus(dto.config.flows, configDb, cookie)
    }
    if (Env.CLICKMAX_ENV !== 'test') {
      void this.dispatcher?.dispatch(
        'hermes.send.template.email.v1',
        {
          to: email,
          template: {
            alias: 'cm-product-under-review-template-3',
            model: {
              name: ownerName,
              projectName,
              firstTwoLettersProjectName: projectName.slice(0, 2),
              email,
              helpCenter: Env.CLICKMAX_HELP_CENTER_URL,
              termsAndPolicies: Env.CLICKMAX_TERMS_AND_POLICIES,
            },
          },
        },
        {
          logger: log,
          mode: 'realtime',
        },
      )
    }

    return affiliationConfig
  }

  private async reinsertOffers(affiliationConfig: FullConfigFromDatabase) {
    const emptyConfig = { config: { pages: [], funnels: [], cloakers: [], flows: [], assets: [] } }
    const offersByConfigId = await this.db
      .selectFrom('Offers')
      .select(['Offers.id as offerId', 'Offers.commission'])
      .where('Offers.configId', '=', affiliationConfig.id)
      .where('Offers.isActive', '=', true)
      .where('Offers.deletedAt', 'is', null)
      .execute()

    const response = {
      ...affiliationConfig,
      config: {
        ...(affiliationConfig.config ?? emptyConfig.config),
        offers: offersByConfigId ?? [],
      },
    }
    return response
  }

  private async handleFlowSharingStatus(
    flowsToInsert: string[],
    configDb: FullConfigFromDatabase | null,
    cookie?: string,
  ) {
    // Activate or update flows
    const enableSharingPromises = flowsToInsert.map(async (flowId) => {
      try {
        await fetch(`${Env.CLICKMAX_FLOWS_BASE_URL}/flows/${flowId}/sharing/enable`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Cookie: cookie!,
          },
          body: JSON.stringify({
            shareSingle: false,
          }),
        })
      } catch (error) {
        console.error('Failed to enable sharing for flows:', (error as Error).message)
      }
    })
    await Promise.all(enableSharingPromises)

    // Deactivate flows not present in flowsToInsert
    if (configDb?.config?.flows?.length) {
      const flowsToDeactivate = configDb.config.flows.filter(
        (flowId) => !flowsToInsert.includes(flowId),
      )
      if (flowsToDeactivate?.length) {
        try {
          const disableSharingPromises = flowsToDeactivate.map(async (flowId) => {
            await fetch(`${Env.CLICKMAX_FLOWS_BASE_URL}/flows/${flowId}/sharing/disable`, {
              method: 'POST',
              headers: {
                Cookie: cookie!,
              },
            })
          })
          await Promise.all(disableSharingPromises)
        } catch (error) {
          console.error('Failed to disable sharing for flows:', (error as Error).message)
        }
      }
    }
  }

  async createOrUpdateConfig(
    ownerId: string,
    dto: CreateOrUpdateConfigBody,
    log: FastifyBaseLogger | null,
    cookie?: string,
  ) {
    if (dto.config?.offers?.length) {
      if (!dto.mainOffer) {
        throw httpErrors.badRequest('Main offer must be provided')
      }

      const isMainOfferValid = dto.config.offers.some((offer) => offer.offerId === dto.mainOffer)
      if (!isMainOfferValid) {
        throw httpErrors.badRequest('One of the offers provided must be marked as main')
      }
    }
    if (dto.mainOffer && !dto.config?.offers?.length) {
      throw httpErrors.badRequest('mainOffer exists: config.offers field must be provided')
    }

    const configDb = await this.db
      .selectFrom('Configs')
      .selectAll()
      .where('projectId', '=', dto.projectId)
      .where('ownerId', '=', ownerId)
      .where('Configs.deletedAt', 'is', null)
      .executeTakeFirst()
    if (configDb) {
      return this.reinsertOffers(await this.handleConfigUpdate(ownerId, dto, configDb, log, cookie))
    }

    const { projectName, ownerName, email } = await this.apiDb
      .selectFrom('Projects')
      .innerJoin('Users', 'Users.id', 'Projects.ownerId')
      .select([
        'Projects.id as projectId',
        'Projects.name as projectName',
        'Users.firstName as ownerName',
        'Users.email',
      ])
      .where('Projects.id', '=', dto.projectId)
      .where('Projects.ownerId', '=', ownerId)
      .executeTakeFirstOrThrow()

    const affiliationConfig = await this.db
      .insertInto('Configs')
      .values({
        ...dto,
        config: await this.configPayloadGenerator(dto),
        ownerId,
        hash: nanoid(10),
        status: 'pending',
      })
      .returning([
        'id',
        'hash',
        'description',
        'about',
        'config',
        'isActive',
        'isEditableProject',
        'isOnMarketplace',
        'projectId',
        'ownerId',
        'mainOffer',
        'tags',
        'commissioningRule',
        'thumbnail',
        'isManualApproval',
        'isBuyerDataAllowed',
        'isNotificationAllowed',
        'isGlobalCommissionActive',
        'supportEmail',
        'status',
      ])
      .executeTakeFirstOrThrow()

    if (dto.config?.offers) {
      const mainOfferCommission = dto.config.offers.find(
        (offer) => offer.offerId === dto.mainOffer,
      )?.commission
      await this.handleOffers(
        ownerId,
        affiliationConfig.id,
        dto.config.offers,
        affiliationConfig.isActive,
        dto.isGlobalCommissionActive,
        mainOfferCommission!,
      )
    }

    if (dto.config?.flows?.length) {
      await this.handleFlowSharingStatus(dto.config.flows, null, cookie)
    }
    if (Env.CLICKMAX_ENV !== 'test') {
      void this.dispatcher?.dispatch(
        'hermes.send.template.email.v1',
        {
          to: email,
          template: {
            alias: 'cm-product-under-review-template-3',
            model: {
              name: ownerName,
              projectName,
              firstTwoLettersProjectName: projectName.slice(0, 2),
              email,
              helpCenter: Env.CLICKMAX_HELP_CENTER_URL,
              termsAndPolicies: Env.CLICKMAX_TERMS_AND_POLICIES,
            },
          },
        },
        {
          logger: log,
          mode: 'realtime',
        },
      )
    }
    return this.reinsertOffers(affiliationConfig)
  }

  private async handleAffiliationsActivation(
    ownerId: string,
    offers: string[],
    isActive: boolean,
    affiliateId?: string,
  ) {
    const result = await this.db
      .updateTable('Affiliations')
      .set({ isSuspended: !isActive, updatedAt: new Date() })
      .where('Affiliations.offerId', 'in', offers)
      .where('Affiliations.ownerId', '=', ownerId)
      .$if(!!affiliateId, (eb) => eb.where('Affiliations.affiliateId', '=', affiliateId!))
      .executeTakeFirstOrThrow()
    return !!result.numUpdatedRows
  }

  private async handleProjectAffiliationsActivation(
    ownerId: string,
    configId: string,
    isActive: boolean,
    projectId: string,
    log: FastifyBaseLogger | null,
    affiliateId?: string,
  ) {
    const { projectName, email } = await this.apiDb
      .selectFrom('Projects')
      .innerJoin('Users', 'Users.id', 'Projects.ownerId')
      .select(['Projects.name as projectName', 'Users.email'])
      .where('Projects.id', '=', projectId)
      .executeTakeFirstOrThrow()

    // Sending email to project owner
    if (!isActive && Env.CLICKMAX_ENV !== 'test') {
      void this.dispatcher?.dispatch(
        'hermes.send.template.email.v1',
        {
          to: email,
          template: {
            alias: 'cm-refused-product-template-3',
            model: {
              projectName,
              email,
              helpCenter: Env.CLICKMAX_HELP_CENTER_URL,
              termsAndPolicies: Env.CLICKMAX_TERMS_AND_POLICIES,
            },
          },
        },
        {
          logger: log,
          mode: 'realtime',
        },
      )
    }

    const result = await this.db
      .updateTable('ProjectAffiliations')
      .set({ isSuspended: !isActive, updatedAt: new Date() })
      .where('ProjectAffiliations.ownerId', '=', ownerId)
      .where('ProjectAffiliations.configId', '=', configId)
      .$if(!!affiliateId, (eb) => eb.where('ProjectAffiliations.affiliateId', '=', affiliateId!))
      .returning(['ProjectAffiliations.projectId', 'ProjectAffiliations.email'])
      .execute()

    if (!result.length) return false

    if (!isActive) {
      // Sending email to affiliates
      const emails = result.map((a) => a.email).filter((email) => email !== null)
      for (const email of emails) {
        if (Env.CLICKMAX_ENV !== 'test') {
          void this.dispatcher?.dispatch(
            'hermes.send.template.email.v1',
            {
              to: email,
              template: {
                alias: 'cm-refused-product-template-1',
                model: {
                  projectName,
                  email,
                  helpCenter: Env.CLICKMAX_HELP_CENTER_URL,
                  termsAndPolicies: Env.CLICKMAX_TERMS_AND_POLICIES,
                },
              },
            },
            {
              logger: log,
              mode: 'realtime',
            },
          )
        }
      }
    }

    return true
  }

  async handleConfigActivation(
    ownerId: string,
    projectId: string,
    isActive: boolean,
    log: FastifyBaseLogger | null,
  ) {
    const config = await this.db
      .updateTable('Configs')
      .set({ isActive, updatedAt: new Date() })
      .where('Configs.projectId', '=', projectId)
      .where('Configs.ownerId', '=', ownerId)
      .where('Configs.deletedAt', 'is', null)
      .returning((eb) => [
        'Configs.id as configId',
        'Configs.isActive as isActive',
        jsonArrayFrom(
          eb
            .selectFrom('Offers')
            .select(['Offers.id as offerId'])
            .where('Offers.deletedAt', 'is', null)
            .whereRef('Configs.id', '=', 'Offers.configId'),
        ).as('offers'),
      ])
      .executeTakeFirstOrThrow()
    this.db.fixInnerSnakeCase(config, 'offers')

    const affiliationsResult = await this.handleAffiliationsActivation(
      ownerId,
      config.offers.map(({ offerId }) => offerId),
      isActive,
    )

    const projectAffiliationsResult = await this.handleProjectAffiliationsActivation(
      ownerId,
      config.configId,
      isActive,
      projectId,
      log,
    )

    return config.isActive === isActive && affiliationsResult && projectAffiliationsResult
  }

  async handleSingleAffiliateActivation(
    ownerId: string,
    projectId: string,
    isActive: boolean,
    affiliateId: string,
    log: FastifyBaseLogger | null,
  ) {
    const config = await this.db
      .selectFrom('Configs')
      .select((eb) => [
        'Configs.id as configId',
        'Configs.isActive as isActive',
        jsonArrayFrom(
          eb
            .selectFrom('Offers')
            .select(['Offers.id as offerId'])
            .where('Offers.deletedAt', 'is', null)
            .whereRef('Configs.id', '=', 'Offers.configId'),
        ).as('offers'),
      ])
      .where('Configs.projectId', '=', projectId)
      .where('Configs.ownerId', '=', ownerId)
      .where('Configs.deletedAt', 'is', null)
      .executeTakeFirstOrThrow()
    this.db.fixInnerSnakeCase(config, 'offers')

    const affiliationResult = await this.handleAffiliationsActivation(
      ownerId,
      config.offers.map(({ offerId }) => offerId),
      isActive,
      affiliateId,
    )
    const projectAffiliationResult = await this.handleProjectAffiliationsActivation(
      ownerId,
      config.configId,
      isActive,
      projectId,
      log,
      affiliateId,
    )

    const { projectName } = await this.apiDb
      .selectFrom('Projects')
      .select('name as projectName')
      .where('id', '=', projectId)
      .executeTakeFirstOrThrow()

    const { email } = await this.apiDb
      .selectFrom('Users')
      .select('email')
      .where('id', '=', affiliateId)
      .executeTakeFirstOrThrow()

    if (Env.CLICKMAX_ENV !== 'test') {
      void this.dispatcher?.dispatch(
        'hermes.send.template.email.v1',
        {
          to: email,
          template: {
            alias: 'cm-refused-product-template-1',
            model: {
              projectName,
              email,
              helpCenter: Env.CLICKMAX_HELP_CENTER_URL,
              termsAndPolicies: Env.CLICKMAX_TERMS_AND_POLICIES,
            },
          },
        },
        {
          logger: log,
          mode: 'realtime',
        },
      )
    }

    return affiliationResult && projectAffiliationResult
  }

  async getConfigByProjectId(projectId: string) {
    const duplicatedProject = await this.db
      .selectFrom('DuplicatedProjects')
      .innerJoin('Configs', 'Configs.id', 'DuplicatedProjects.configId')
      .select('Configs.projectId as sourceProjectId')
      .where('DuplicatedProjects.id', '=', projectId)
      .where('DuplicatedProjects.deletedAt', 'is', null)
      .executeTakeFirst()

    const sourceProjectId = duplicatedProject ? duplicatedProject.sourceProjectId : projectId

    const configByProjectId = await this.db
      .selectFrom('Configs')
      .select([
        'id',
        'hash',
        'description',
        'about',
        'config',
        'isActive',
        'isEditableProject',
        'isOnMarketplace',
        'projectId',
        'ownerId',
        'mainOffer',
        'tags',
        'commissioningRule',
        'thumbnail',
        'isManualApproval',
        'isBuyerDataAllowed',
        'isNotificationAllowed',
        'isGlobalCommissionActive',
        'supportEmail',
        'status',
      ])
      .where('Configs.projectId', '=', sourceProjectId)
      .where('Configs.deletedAt', 'is', null)
      .executeTakeFirstOrThrow()

    return this.reinsertOffers(configByProjectId)
  }

  async createAffiliations(ownerId: string, projectId: string, email: string) {
    const offersToAffiliate = (await this.getConfigByProjectId(projectId)).config.offers
    if (offersToAffiliate.length) {
      const insertPromises = offersToAffiliate.map(({ offerId, commission }) =>
        this.affiliationService.createAffiliations(
          ownerId,
          {
            offerId,
            affiliationsPayload: [{ email, commission }],
          },
          true,
        ),
      )
      return await Promise.all(insertPromises)
    }
    return []
  }

  private async fetchProjectDuplication(
    ownerId: string,
    affiliateId: string,
    sourceProjectId: string,
    sourcePagesIds?: string[],
    sourceFunnelsIds?: string[],
    sourceCloakersIds?: string[],
    sourceAssetsIds?: string[],
    cookie?: string,
  ): Promise<DuplicatedByConfigResponse> {
    const isNotInternal = cookie && ownerId !== Env.CLICKMAX_OWNER_ID
    const API_URL = `${Env.CLICKMAX_PLATFORM_API_BASE_URL}/projects-affiliates${
      !isNotInternal ? '/internal' : ''
    }`
    const EDITOR_URL = `${Env.CLICKMAX_EDITOR_API_BASE_URL}/api/assets/duplicate${
      !isNotInternal ? '/internal' : ''
    }`

    const duplicationProjectBody = {
      ownerId,
      affiliateId,
      sourceProjectId,
      sourcePagesIds,
      sourceFunnelsIds,
      sourceCloakersIds,
      isInternalDuplication: !isNotInternal,
    }
    const duplicationAssetsBody = {
      sourceAssetsIds,
      affiliateId: isNotInternal ? null : affiliateId,
      projectId: null as string | null,
      projectName: null as string | null,
      isInternalDuplication: !isNotInternal,
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(isNotInternal
        ? { Cookie: cookie }
        : { [Env.CLICKMAX_INTERNAL_HEADER]: Env.CLICKMAX_INTERNAL_SECRET }),
    }

    // Duplicating project, pages, funnels, cloakers
    let duplicateProjectResponse: Response
    let duplicateProjectData: Omit<Static<typeof DuplicatedByConfigResponse>, 'duplicatedAssets'>
    try {
      duplicateProjectResponse = await fetch(API_URL, {
        method: 'POST',
        headers,
        body: JSON.stringify(duplicationProjectBody),
      })
      duplicateProjectData = (await duplicateProjectResponse.json()) as Omit<
        Static<typeof DuplicatedByConfigResponse>,
        'duplicatedAssets'
      >
    } catch (error) {
      throw httpErrors.internalServerError(
        `Failed to fetch project duplication - ${(error as Error).message}`,
      )
    }

    // Duplicating assets
    let duplicateAssetsResponse: Response
    let duplicatedAssets: Static<typeof DuplicatedAssets> = []
    if (duplicateProjectResponse.ok && sourceAssetsIds?.length) {
      try {
        duplicateAssetsResponse = await fetch(EDITOR_URL, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            ...duplicationAssetsBody,
            projectId: duplicateProjectData.duplicatedProject.id,
            projectName: duplicateProjectData.duplicatedProject.name,
          }),
        })
        duplicatedAssets = (await duplicateAssetsResponse.json()) as Static<typeof DuplicatedAssets>
      } catch (error) {
        if (duplicateProjectData) {
          const { 'Content-Type': _, ...deleteHeaders } = headers
          const projectSlug = duplicateProjectData.duplicatedProject.slug
          const DELETE_PROJECT_API_URL = `${
            Env.CLICKMAX_PLATFORM_BASE_URL
          }/api/projects/${projectSlug}${!isNotInternal ? '/internal' : ''}`
          try {
            await fetch(DELETE_PROJECT_API_URL, {
              method: 'DELETE',
              headers: deleteHeaders,
            })
          } catch (error) {
            throw httpErrors.internalServerError(
              `Failed to delete failed project ${projectSlug} - ${(error as Error).message}`,
            )
          }
        }
        throw httpErrors.internalServerError(
          `Failed to duplicate assets - ${(error as Error).message}`,
        )
      }
    }
    return { ...duplicateProjectData, duplicatedAssets }
  }

  private async getDuplicatedProject(affiliateId: string, projectId: string) {
    return await this.db
      .selectFrom('DuplicatedProjects')
      .innerJoin('Configs', 'Configs.id', 'DuplicatedProjects.configId')
      .select('DuplicatedProjects.id')
      .where('DuplicatedProjects.ownerId', '=', affiliateId)
      .where('DuplicatedProjects.deletedAt', 'is', null)
      .where('Configs.projectId', '=', projectId)
      .executeTakeFirst()
  }

  private async isProjectDeleted(projectId: string) {
    const project = await this.apiDb
      .selectFrom('Projects')
      .select('Projects.deletedAt')
      .where('Projects.id', '=', projectId)
      .executeTakeFirst()
    return !!project?.deletedAt
  }

  async upsertDuplicatedProject(
    duplicatedProject: { id: string } | undefined,
    newProjectId: string,
    affiliateId: string,
    configId: string,
  ) {
    if (duplicatedProject) {
      await this.db
        .updateTable('DuplicatedProjects')
        .set({ id: newProjectId, updatedAt: new Date() })
        .where('DuplicatedProjects.ownerId', '=', affiliateId)
        .where('DuplicatedProjects.configId', '=', configId)
        .executeTakeFirstOrThrow()
    } else {
      await this.db
        .insertInto('DuplicatedProjects')
        .values({ id: newProjectId, ownerId: affiliateId, configId })
        .returningAll()
        .executeTakeFirstOrThrow()
    }
  }

  async affiliateToOffers(affiliateId: string, email: string, hash: string) {
    // Fetch config data
    const configData = await this.db
      .selectFrom('Configs')
      .select(['Configs.projectId', 'Configs.ownerId', 'Configs.id as configId'])
      .where('Configs.hash', '=', hash)
      .where('Configs.deletedAt', 'is', null)
      .executeTakeFirstOrThrow()

    if (configData.ownerId === affiliateId) {
      throw httpErrors.badRequest('Project belongs to this user. Cannot duplicate it.')
    }

    // Create affiliations
    return this.createAffiliations(configData.ownerId, configData.projectId, email)
  }

  async duplicateByConfig(
    affiliateId: string,
    email: string,
    hash: string,
    log: FastifyBaseLogger | null,
    cookie?: string,
  ) {
    // Fetch config data
    const configData = await this.db
      .selectFrom('Configs')
      .select(['Configs.projectId', 'Configs.config', 'Configs.ownerId', 'Configs.id as configId'])
      .where('Configs.hash', '=', hash)
      .where('Configs.deletedAt', 'is', null)
      .executeTakeFirstOrThrow()

    if (configData.ownerId === affiliateId) {
      throw httpErrors.badRequest('Project belongs to this user. Cannot duplicate it.')
    }

    // Check if project has already been duplicated
    const duplicatedProject = await this.getDuplicatedProject(affiliateId, configData.projectId)
    if (duplicatedProject && !(await this.isProjectDeleted(duplicatedProject.id))) {
      throw httpErrors.badRequest('Project already duplicated by this user')
    }

    // Create affiliations
    await this.createAffiliations(configData.ownerId, configData.projectId, email)

    let duplicationByConfig: DuplicatedByConfigResponse | null = null
    try {
      // Duplicate project
      duplicationByConfig = await this.fetchProjectDuplication(
        configData.ownerId,
        affiliateId,
        configData.projectId,
        configData.config?.pages,
        configData.config?.funnels,
        configData.config?.cloakers,
        configData.config?.assets,
        cookie,
      )
    } catch (error) {
      throw httpErrors.internalServerError(
        `Failed to duplicate project - ${(error as Error).message}`,
      )
    }

    if (duplicationByConfig) {
      // Handle duplicated project record
      await this.upsertDuplicatedProject(
        duplicatedProject,
        duplicationByConfig.duplicatedProject.id,
        affiliateId,
        configData.configId,
      )
      const projectAffiliation = await this.db
        .selectFrom('ProjectAffiliations')
        .select(['id'])
        .where('ProjectAffiliations.affiliateId', '=', affiliateId)
        .where('ProjectAffiliations.ownerId', '=', configData.ownerId)
        .where('ProjectAffiliations.projectId', '=', configData.projectId)
        .where('ProjectAffiliations.deletedAt', 'is', null)
        .executeTakeFirst()

      if (!projectAffiliation) {
        await this.projectAffiliationService.createProjectAffiliation(
          affiliateId,
          configData.projectId,
          '',
          log,
        )
      }
    }

    return duplicationByConfig
  }

  async uploadConfigThumbnail(
    ownerId: string,
    configId: string,
    mimetype: string,
    log: FastifyBaseLogger | null,
  ) {
    const filename = [ownerId, 'configs', configId, 'thumbnail']

    const signedUrl = await this.s3.projects.getSignedUploadUrl(filename, mimetype)
    const finalUrl = this.s3.projects.getUrl(filename)

    // do not wait for the invalidation to complete
    void this.s3.projects.invalidateFiles(filename).catch((error) => log?.error(error))

    return {
      signedUrl,
      filename: filename.join('/'),
      finalUrl,
    }
  }

  async saveThumbnailUrl(ownerId: string, configId: string, thumbnailUrl: string) {
    const result = await this.db
      .updateTable('Configs')
      .set({ thumbnail: thumbnailUrl, updatedAt: new Date(), status: 'pending' })
      .where('id', '=', configId)
      .where('ownerId', '=', ownerId)
      .executeTakeFirstOrThrow()
    return !!result.numUpdatedRows
  }

  async getPagesForSelection(ownerId: string, projectId: string) {
    const pages = await this.apiDb
      .selectFrom('Projects')
      .innerJoin('Pages', 'Pages.projectId', 'Projects.id')
      .innerJoin('Domains', 'Domains.id', 'Pages.domainId')
      .leftJoin('FunnelNodes', 'FunnelNodes.pageId', 'Pages.id')
      .select([
        'Pages.id',
        'Pages.name',
        'Pages.slug',
        'Domains.name as domainName',
        'Pages.type',
        'FunnelNodes.funnelId',
      ])
      .where('Projects.id', '=', projectId)
      .where('Projects.ownerId', '=', ownerId)
      .execute()

    if (!pages.length) throw httpErrors.notFound('Could not find any related page')

    const pagesIdsInFunnelsV1 = pages.filter((page) => page.funnelId !== null).map((p) => p.id)
    const pagesIdsInFunnelsV2 = (
      await this.funnelsDb
        .selectFrom('Nodes')
        .select(['Nodes.pageId'])
        .where(
          'Nodes.pageId',
          'in',
          pages.map((p) => p.id),
        )
        .execute()
    ).map((p) => p.pageId)

    const pagesForSelection = []
    for (const { id, name, slug, domainName, type } of pages) {
      pagesForSelection.push({
        id,
        name,
        slug,
        domainName,
        type,
        isInFunnel: !!(pagesIdsInFunnelsV1.includes(id) || pagesIdsInFunnelsV2.includes(id)),
      })
    }
    return { quantity: pages.length, pages: pagesForSelection }
  }

  async getFunnelsForSelection(
    ownerId: string,
    projectId: string,
  ): Promise<GetFunnelsForSelectionResponse> {
    const funnelsV1 = await this.apiDb
      .selectFrom('Funnels')
      .innerJoin('Projects', 'Projects.id', 'Funnels.projectId')
      .select((eb) => [
        'Funnels.id',
        'Funnels.name',
        jsonArrayFrom(
          eb
            .selectFrom('FunnelNodes')
            .select(['FunnelNodes.pageId as id'])
            .whereRef('FunnelNodes.funnelId', '=', 'Funnels.id'),
        ).as('pages'),
      ])
      .where('Projects.ownerId', '=', ownerId)
      .where('Funnels.projectId', '=', projectId)
      .where('Funnels.deletedAt', 'is', null)
      .execute()

    if (!funnelsV1.length) {
      throw httpErrors.notFound('Could not find any related funnel')
    }

    const funnelsV2 = await this.funnelsDb
      .selectFrom('Funnels')
      .select((eb) => [
        'Funnels.id',
        jsonArrayFrom(
          eb
            .selectFrom('Nodes')
            .select(['Nodes.pageId as id'])
            .whereRef('Nodes.funnelId', '=', 'Funnels.id'),
        ).as('pages'),
      ])
      .where(
        'Funnels.id',
        'in',
        funnelsV1.map((f) => f.id),
      )
      .execute()

    const mergedFunnels = funnelsV1.map((funnelV1) => {
      const funnelV2 = funnelsV2.find((f) => f.id === funnelV1.id)
      return {
        id: funnelV1.id,
        name: funnelV1.name,
        pagesQuantity: funnelV1.pages.length + (funnelV2?.pages.length ?? 0),
      }
    })
    return {
      quantity: mergedFunnels.length,
      funnels: mergedFunnels,
    }
  }

  async getCloakersForSelection(ownerId: string, projectId: string, pageIds: string[]) {
    const cloakersForSelection = await this.apiDb
      .selectFrom('Cloakers')
      .innerJoin('Projects', 'Projects.id', 'Cloakers.projectId')
      .fullJoin('Pages as NeutralPages', 'NeutralPages.id', 'Cloakers.neutralPageId')
      .fullJoin('Pages as AdPages', 'AdPages.id', 'Cloakers.adPageId')
      .select([
        'Cloakers.id',
        'Cloakers.name',
        'NeutralPages.id as neutralPageId',
        'NeutralPages.name as neutralPageName',
        'AdPages.id as adPageId',
        'AdPages.name as adPageName',
      ])
      .where('Cloakers.projectId', '=', projectId)
      .where('Cloakers.active', '=', true)
      .where('Projects.ownerId', '=', ownerId)
      .execute()

    return {
      quantity: cloakersForSelection.length,
      cloakers: cloakersForSelection.map(
        ({ id, name, neutralPageId, adPageId, neutralPageName, adPageName }) => {
          const missingPages: {
            adPage: { id: string; name: string } | null
            neutralPage: { id: string; name: string } | null
          } | null = {
            adPage: null,
            neutralPage: null,
          }

          if (neutralPageId && !pageIds.includes(neutralPageId)) {
            missingPages.neutralPage = { id: neutralPageId, name: neutralPageName! }
          }

          if (adPageId && !pageIds.includes(adPageId)) {
            missingPages.adPage = { id: adPageId, name: adPageName! }
          }

          return {
            id: id!,
            name: name!,
            isActiveForSelection: Object.values(missingPages).filter(Boolean).length === 0,
            missingPages,
            pagesQuantity: [neutralPageId, adPageId].filter(Boolean).length,
          }
        },
      ),
    }
  }

  async getFlowsForSelection(ownerId: string, projectId: string) {
    const flows = await this.flowsDb
      .selectFrom('Flows')
      .select(['Flows.id', 'Flows.name'])
      .where('Flows.ownerId', '=', ownerId)
      .where('Flows.projectId', '=', projectId)
      .execute()

    return {
      quantity: flows.length,
      flows,
    }
  }

  async getAssetsForSelection(
    ownerId: string,
    projectId: string,
  ): Promise<GetAssetsForSelectionResponse> {
    const assets = await this.editorDb
      .selectFrom('Assets')
      .selectAll('Assets')
      .leftJoin('AssetsAssociations', 'AssetsAssociations.assetId', 'Assets.id')
      .where('Assets.userId', '=', ownerId)
      .where('AssetsAssociations.projectId', '=', projectId)
      .where('Assets.deletedAt', 'is', null)
      .where('AssetsAssociations.deletedAt', 'is', null)
      .execute()

    return {
      quantity: assets.length,
      assets,
    }
  }

  async getOwnerProjects(ownerId: string) {
    const projects = await this.db
      .selectFrom('Configs')
      .select(['Configs.projectId as id', 'Configs.isActive', 'Configs.status'])
      .where('Configs.ownerId', '=', ownerId)
      .where('Configs.deletedAt', 'is', null)
      .execute()

    if (!projects.length)
      throw httpErrors.notFound(
        `Could not find any project configs related to owner with ID ${ownerId}`,
      )

    return projects.map(({ id, status, isActive }) => ({
      id,
      isAvailableForAffiliation: status === 'approved' && isActive,
    }))
  }

  async getAffiliatedProjects(affiliateId: string) {
    const affiliations = await this.db
      .selectFrom('ProjectAffiliations')
      .innerJoin(
        'DuplicatedProjects',
        'DuplicatedProjects.configId',
        'ProjectAffiliations.configId',
      )
      .innerJoin('Configs', 'Configs.id', 'ProjectAffiliations.configId')
      .select([
        'DuplicatedProjects.id',
        'ProjectAffiliations.ownerApprovalStatus',
        'ProjectAffiliations.isSuspended',
        'Configs.isActive',
        'Configs.status',
      ])
      .where('ProjectAffiliations.affiliateId', '=', affiliateId)
      .where('DuplicatedProjects.ownerId', '=', affiliateId)
      .where('DuplicatedProjects.deletedAt', 'is', null)
      .where('ProjectAffiliations.deletedAt', 'is', null)
      .execute()

    if (!affiliations.length) {
      throw httpErrors.notFound(
        `Could not find any projects related to affiliate with ID ${affiliateId}`,
      )
    }

    return affiliations.map(({ id, status, isActive, ownerApprovalStatus, isSuspended }) => ({
      id,
      isAffiliationActive:
        status === 'approved' && isActive && ownerApprovalStatus === 'approved' && !isSuspended,
    }))
  }

  async deleteConfig(projectId: string, ownerId: string) {
    const response = await this.db
      .updateTable('Configs')
      .set({ deletedAt: new Date(), updatedAt: new Date() })
      .where('Configs.ownerId', '=', ownerId)
      .where('Configs.projectId', '=', projectId)
      .executeTakeFirstOrThrow()

    return !!response.numUpdatedRows
  }
}
