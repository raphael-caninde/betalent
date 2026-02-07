import type { AffiliatesKyselyDb, ConfigsStatus } from '@clickmax/models/affiliates'
import type { ApiKyselyDb } from '@clickmax/models/api'
import {
  type BasicPaginateInputSchema,
  paginate,
  paginateToLimitOffset,
} from '@clickmax/models/base'
import type { OfferSchema, ProductsKyselyDb } from '@clickmax/models/products'
import { httpErrors } from '@fastify/sensible'
import type { Static } from '@sinclair/typebox'
import type { FastifyBaseLogger } from 'fastify'
import type { AdminDispatcher } from '../events/plugin.js'
import { definedInProd } from '../util/assert.js'
import { calculateDifferenceInDays } from '../util/calculateDifferenceInDays.js'
import { dateFormatter } from '../util/dateFormatter.js'
import { Env } from '../util/environment.js'
import type { PaginationParams, ProjectInfo, UpdateProjectRequest } from './models.js'

export class ProjectsService {
  constructor(
    private apiDb: ApiKyselyDb,
    private affiliatesDb: AffiliatesKyselyDb,
    private productsDb: ProductsKyselyDb,
    private dispatcher = definedInProd<AdminDispatcher>('dispatcher'),
  ) {}
  async getNumberOfProjectsByOwner(ownerIds: string[]) {
    return await this.affiliatesDb
      .selectFrom('Configs')
      .select((eb) => [
        'Configs.ownerId',
        eb.fn
          .count('Configs.projectId')
          .distinct()
          .filterWhere('Configs.status', '=', 'pending')
          .$castTo<number>()
          .as('pendingProjects'),
        eb.fn
          .count('Configs.projectId')
          .distinct()
          .filterWhere('Configs.status', '=', 'approved')
          .$castTo<number>()
          .as('approvedProjects'),
        eb.fn
          .count('Configs.projectId')
          .distinct()
          .filterWhere('Configs.status', '=', 'refused')
          .$castTo<number>()
          .as('refusedProjects'),
        eb.fn
          .count('Configs.projectId')
          .distinct()
          .filterWhere('Configs.status', '=', 'blocked')
          .$castTo<number>()
          .as('blockedProjects'),
      ])
      .where('Configs.ownerId', 'in', ownerIds)
      .groupBy(['Configs.ownerId'])
      .execute()
  }

  async listProjects(
    input: BasicPaginateInputSchema,
    order: Static<typeof PaginationParams.properties.order>,
    column: 'requestDate' | 'status',
    filters: {
      approved: boolean
      refused: boolean
      pending: boolean
      blocked: boolean
    },
    searchTerm?: string,
  ) {
    const { limit, offset } = paginateToLimitOffset(input)
    let projectsApiData: {
      name: string
      isFeatured: boolean
      featuredAt: Date | null
      firstName: string
      email: string
      lastName: string
      projectId: string
    }[] = []

    const configStatusFilters = Object.entries(filters)
      .map((filter) => {
        if (filter[1]) return filter[0]
        return null
      })
      .filter((filter) => !!filter) as ConfigsStatus[]

    if (searchTerm) {
      projectsApiData = await this.apiDb
        .selectFrom('Projects')
        .innerJoin('Users', 'Users.id', 'Projects.ownerId')
        .select([
          'Projects.id as projectId',
          'Projects.name',
          'Users.firstName',
          'Users.lastName',
          'Users.email',
          'Users.isFeatured',
          'Users.featuredAt',
        ])
        .$if(!!searchTerm, (eb) =>
          eb.where((qb) =>
            qb.or([
              qb(
                qb.fn('lower', [
                  qb.fn('concat', [
                    'Users.firstName',
                    qb.cast(qb.val(' '), 'varchar'),
                    'Users.lastName',
                  ]),
                ]),
                'like',
                `%${searchTerm!.toLowerCase()}%`,
              ),
              qb(qb.fn('lower', ['Projects.name']), 'like', `%${searchTerm}%`),
            ]),
          ),
        )
        .execute()

      if (!projectsApiData.length) return paginate([], 0, input.perPage)
    }

    const projectsApprovalRequests = await this.affiliatesDb
      .selectFrom('Configs')
      .select((eb) => [
        eb.fn.countAll().over().$castTo<number>().as('total'),
        'Configs.projectId',
        'Configs.ownerId',
        'Configs.status',
        'Configs.createdAt as requestDate',
        'Configs.isFeatured',
        'Configs.featuredAt',
        'Configs.refusedReason',
        'Configs.internalNotes',
        'Configs.moderatorId',
        'Configs.moderatedAt',
        eb
          .selectFrom('ProjectAffiliations')
          .select((qb) =>
            qb.fn
              .count('ProjectAffiliations.affiliateId')
              .distinct()
              .filterWhereRef('ProjectAffiliations.ownerId', '=', 'Configs.ownerId')
              .filterWhere('ProjectAffiliations.ownerApprovalStatus', '=', 'approved')
              .filterWhere('ProjectAffiliations.deletedAt', 'is', null)
              .$castTo<number>()
              .as('numberOfAffiliatesByOwner'),
          )
          .as('numberOfAffiliatesByOwner'),
        eb
          .selectFrom('ProjectAffiliations')
          .select((qb) =>
            qb.fn
              .count('ProjectAffiliations.affiliateId')
              .distinct()
              .filterWhereRef('ProjectAffiliations.projectId', '=', 'Configs.projectId')
              .filterWhere('ProjectAffiliations.ownerApprovalStatus', '=', 'approved')
              .filterWhere('ProjectAffiliations.deletedAt', 'is', null)
              .$castTo<number>()
              .as('numberOfAffiliatesByProject'),
          )
          .as('numberOfAffiliatesByProject'),
      ])
      .$if(!!configStatusFilters.length, (eb) =>
        eb.where('Configs.status', 'in', configStatusFilters),
      )
      .$if(!!projectsApiData.length, (eb) =>
        eb.where(
          'Configs.projectId',
          'in',
          projectsApiData.map((p) => p.projectId),
        ),
      )
      .limit(limit)
      .offset(offset)
      .orderBy((a) => a.case().when('Configs.isFeatured', '=', true).then(1).else(2).end())
      .orderBy(column, order)
      .execute()

    if (!projectsApprovalRequests.length) return paginate([], 0, input.perPage)

    if (!searchTerm) {
      projectsApiData = await this.apiDb
        .selectFrom('Projects')
        .innerJoin('Users', 'Users.id', 'Projects.ownerId')
        .select([
          'Projects.id as projectId',
          'Projects.name',
          'Users.firstName',
          'Users.lastName',
          'Users.email',
          'Users.isFeatured',
          'Users.featuredAt',
        ])
        .where(
          'Projects.id',
          'in',
          projectsApprovalRequests.map((p) => p.projectId),
        )
        .execute()
    }

    const moderators = await this.apiDb
      .selectFrom('Users')
      .select(['id', 'firstName', 'lastName'])
      .where(
        'Users.id',
        'in',
        projectsApprovalRequests.map((p) => p.moderatorId),
      )
      .execute()

    const numberOfProjectsByOwner = await this.getNumberOfProjectsByOwner(
      projectsApprovalRequests.map((p) => p.ownerId),
    )
    return paginate(
      projectsApprovalRequests.map(
        ({
          ownerId,
          projectId,
          requestDate,
          status,
          featuredAt,
          isFeatured,
          numberOfAffiliatesByOwner,
          numberOfAffiliatesByProject,
          refusedReason,
          internalNotes,
          moderatorId,
          moderatedAt,
        }) => {
          const ownerNumberOfProjects = numberOfProjectsByOwner.find((n) => n.ownerId === ownerId)

          const projectApiData = projectsApiData.find((p) => p.projectId === projectId)

          const moderator = moderators.find((m) => m.id === moderatorId)

          const owner = {
            id: ownerId,
            name: `${projectApiData?.firstName || ''} ${projectApiData?.lastName || ''}`,
            email: projectApiData?.email || '',
            approvedProjects: ownerNumberOfProjects?.approvedProjects || 0,
            refusedProjects: ownerNumberOfProjects?.refusedProjects || 0,
            numberOfAffiliates: numberOfAffiliatesByOwner || 0,
            isFeatured: projectApiData?.isFeatured || false,
            daysAsFeatured: projectApiData?.featuredAt
              ? calculateDifferenceInDays(projectApiData?.featuredAt, new Date())
              : 0,
          }

          const project: ProjectInfo = {
            id: projectId,
            name: projectApiData?.name || '',
            requestDate: dateFormatter(requestDate),
            status,
            isFeatured,
            daysAsFeatured: featuredAt ? calculateDifferenceInDays(featuredAt, new Date()) : 0,
            numberOfAffiliates: numberOfAffiliatesByProject || 0,
            moderationInfo: null,
          }

          if (moderatedAt) {
            project.moderationInfo = {
              refusedReason,
              internalNotes,
              moderatorId,
              moderatorName: moderator
                ? `${moderator.firstName || ''} ${moderator.lastName || ''}`
                : '',
              moderatedAt: dateFormatter(moderatedAt),
            }
          }

          return { owner, project }
        },
      ),
      projectsApprovalRequests[0]?.total || 0,
      input.perPage,
    )
  }

  async getProjectDetails(projectId: string) {
    const project = await this.apiDb
      .selectFrom('Projects')
      .innerJoin('Users', 'Users.id', 'Projects.ownerId')
      .select([
        'Projects.id as projectId',
        'Projects.name as projectName',
        'Users.id as ownerId',
        'Users.firstName as ownerFirstName',
        'Users.lastName as ownerLastName',
        'Users.imageUrl as ownerImageUrl',
      ])
      .where('Projects.id', '=', projectId)
      .where('Projects.deletedAt', 'is', null)
      .executeTakeFirstOrThrow()

    const numberOfProjectsByOwner = await this.getNumberOfProjectsByOwner([project.ownerId])

    const projectConfig = await this.affiliatesDb
      .selectFrom('Configs')
      .select([
        'id',
        'mainOffer',
        'config',
        'about',
        'description',
        'thumbnail',
        'tags',
        'commissioningRule',
        'isManualApproval',
      ])
      .where('Configs.projectId', '=', projectId)
      .where('Configs.isActive', '=', true)
      .where('Configs.deletedAt', 'is', null)
      .executeTakeFirst()

    if (!projectConfig) {
      throw httpErrors.notFound('Could not found active config')
    }

    const activeOffers = await this.affiliatesDb
      .selectFrom('Offers')
      .select(['id', 'commission'])
      .where('Offers.configId', '=', projectConfig!.id)
      .where('Offers.isActive', '=', true)
      .where('Offers.deletedAt', 'is', null)
      .execute()

    let mainOffer: {
      id: string
      name: string
      price: number
      commission: number
      hash: string
      type: Static<typeof OfferSchema.properties.type>
    } | null = null
    const otherOffers: {
      id: string
      name: string
      price: number
      commission: number
      hash: string
      type: Static<typeof OfferSchema.properties.type>
    }[] = []

    if (activeOffers.length) {
      const offersApiData = await this.productsDb
        .selectFrom('Offers')
        .select([
          'Offers.id',
          'Offers.originalPrice',
          'Offers.newPrice',
          'Offers.name',
          'Offers.hash',
          'Offers.type',
        ])
        .where(
          'Offers.id',
          'in',
          activeOffers.map((o) => o.id),
        )
        .orderBy('Offers.name')
        .execute()

      const mainOfferId = projectConfig!.mainOffer

      for (const activeOffer of activeOffers) {
        const offer = offersApiData.find((o) => o.id === activeOffer.id)!
        if (activeOffer.id === mainOfferId) {
          mainOffer = {
            id: offer.id,
            name: offer.name,
            price: offer.newPrice ?? offer.originalPrice,
            commission: activeOffer.commission,
            hash: offer.hash,
            type: offer.type as Static<typeof OfferSchema.properties.type>,
          }
        } else {
          otherOffers.push({
            id: offer.id,
            name: offer.name,
            price: offer.newPrice ?? offer.originalPrice,
            commission: activeOffer.commission,
            hash: offer.hash,
            type: offer.type as Static<typeof OfferSchema.properties.type>,
          })
        }
      }
    }
    const projectContent = {
      products: !!activeOffers.length,
      pages: !!projectConfig!.config?.pages.length,
      funnels: !!projectConfig!.config?.funnels.length,
      flows: !!projectConfig!.config?.flows.length,
      cloakers: !!projectConfig!.config?.cloakers.length,
    }

    let offersQuantity = 0
    if (mainOffer) {
      offersQuantity = otherOffers.length ? otherOffers.length + 1 : 1
    }

    return {
      owner: {
        name: `${project.ownerFirstName} ${project.ownerLastName}`,
        about: projectConfig!.about,
        imageUrl: project.ownerImageUrl,
        pendingProjects: numberOfProjectsByOwner[0]?.pendingProjects || 0,
        approvedProjects: numberOfProjectsByOwner[0]?.approvedProjects || 0,
        refusedProjects: numberOfProjectsByOwner[0]?.refusedProjects || 0,
        blockedProjects: numberOfProjectsByOwner[0]?.blockedProjects || 0,
      },
      project: {
        id: project.projectId,
        name: project.projectName,
        content: projectContent,
        description: projectConfig!.description,
        thumbnail: projectConfig!.thumbnail,
        isManualApproval: projectConfig!.isManualApproval,
      },
      mainOffer,
      otherOffers,
      offersQuantity,
      tags: projectConfig!.tags,
      commissioningRule: projectConfig!.commissioningRule,
    }
  }

  async updateProjectStatus(
    projectId: string,
    dto: UpdateProjectRequest,
    moderatorId: string,
    log: FastifyBaseLogger | null,
  ) {
    const project = await this.affiliatesDb
      .updateTable('Configs')
      .set({
        status: dto.status,
        refusedReason: dto.refusedReason?.join(', '),
        internalNotes: dto.internalNotes,
        moderatorId,
        moderatedAt: new Date(),
        updatedAt: new Date(),
      })
      .where('Configs.projectId', '=', projectId)
      .returning(['Configs.projectId', 'Configs.ownerId'])
      .executeTakeFirstOrThrow()

    if (!['approved', 'refused'].includes(dto.status)) {
      return true
    }

    const { email, name, projectName } = await this.apiDb
      .selectFrom('Users')
      .innerJoin('Projects', 'Projects.ownerId', 'Users.id')
      .select([
        'Users.id',
        'Users.email',
        'Users.firstName as name',
        'Projects.name as projectName',
      ])
      .where('Users.id', '=', project.ownerId)
      .where('Projects.id', '=', projectId)
      .executeTakeFirstOrThrow()

    const emailType = {
      refused: 'cm-refused-product-template-4',
      blocked: 'cm-refused-product-template-4',
      approved: 'cm-product-approved-template-2',
      pending: 'cm-product-under-review-template-3',
    } as const

    const model = {
      projectName,
      email,
      firstTwoLettersProjectName: projectName.slice(0, 2),
      helpCenter: Env.CLICKMAX_HELP_CENTER_URL,
      termsAndPolicies: Env.CLICKMAX_TERMS_AND_POLICIES,
      name,
    }

    void this.dispatcher?.dispatch(
      'hermes.send.template.email.v1',
      {
        to: email,
        template: {
          alias: emailType[dto.status],
          model,
        },
      },
      {
        logger: log,
        mode: 'realtime',
      },
    )

    return true
  }

  async updateFeaturedProjectStatus(projectId: string, isFeatured: boolean) {
    const { tags } = await this.affiliatesDb
      .selectFrom('Configs')
      .select('Configs.tags')
      .where('Configs.projectId', '=', projectId)
      .executeTakeFirstOrThrow()

    const newTags = isFeatured
      ? [...tags, 'PROJETO DESTAQUE']
      : tags.filter((t) => t !== 'PROJETO DESTAQUE')

    const updateResult = await this.affiliatesDb
      .updateTable('Configs')
      .set({
        isFeatured,
        featuredAt: isFeatured ? new Date() : null,
        updatedAt: new Date(),
        tags: newTags,
      })
      .where('Configs.projectId', '=', projectId)
      .executeTakeFirst()

    return !!updateResult.numUpdatedRows
  }
}
