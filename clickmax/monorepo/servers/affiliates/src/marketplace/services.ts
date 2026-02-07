import type { AffiliatesKyselyDb } from '@clickmax/models/affiliates'
import type { ApiKyselyDb } from '@clickmax/models/api'
import {
  type BasicPaginateInputSchema,
  paginate,
  paginateToLimitOffset,
} from '@clickmax/models/base'
import type { OfferSchema, ProductsKyselyDb } from '@clickmax/models/products'
import { httpErrors } from '@fastify/sensible'
import type { Static } from '@sinclair/typebox'
import { jsonArrayFrom } from 'kysely/helpers/postgres'
import type {
  GetMarketplaceProjectCardsParams,
  GetMarketplaceProjectResponse,
  GetSimpleProjectInfoResponse,
  ProjectCardSchema,
} from './models.js'

export class MarketplaceService {
  constructor(
    private db: AffiliatesKyselyDb,
    private apiDb: ApiKyselyDb,
    private productsDb: ProductsKyselyDb,
  ) {}

  async getMarketplaceProject(
    projectId: string,
    isDashboardQuery = false,
  ): Promise<GetMarketplaceProjectResponse | GetSimpleProjectInfoResponse> {
    const project = await this.apiDb
      .selectFrom('Projects')
      .select(['id', 'name', 'ownerId'])
      .where('Projects.id', '=', projectId)
      .where('Projects.deletedAt', 'is', null)
      .executeTakeFirstOrThrow()

    const owner = await this.apiDb
      .selectFrom('Users')
      .select(['firstName', 'lastName', 'imageUrl'])
      .where('Users.id', '=', project.ownerId)
      .executeTakeFirstOrThrow()

    const projectConfig = await this.db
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
      if (!isDashboardQuery) throw httpErrors.notFound('Could not found active config')
      if (isDashboardQuery)
        return { project: { name: project.name }, mainOffer: null, otherOffers: [] }
    }
    const activeOffers = await this.db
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
      assets: !!projectConfig!.config?.assets.length,
    }

    let offersQuantity = 0
    if (mainOffer) {
      offersQuantity = otherOffers.length ? otherOffers.length + 1 : 1
    }

    return {
      owner: {
        name: `${owner.firstName} ${owner.lastName}`,
        about: projectConfig!.about,
        imageUrl: owner.imageUrl,
      },
      project: {
        id: project.id,
        name: project.name,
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

  private calculateMininumCommission(
    offers: {
      id: string
      originalPrice: number
      newPrice: number | null
      commission: number | null
      configId: string | null
    }[],
  ) {
    let mininumCommission = Number.POSITIVE_INFINITY

    for (const offer of offers) {
      const commissionValue =
        ((offer.commission! / 100) * (offer.newPrice ?? offer.originalPrice)) / 100
      if (commissionValue < mininumCommission) {
        mininumCommission = commissionValue
      }
    }

    return Number(mininumCommission.toFixed(2))
  }

  private insertOfferCommissions(
    affiliationOffers: { id: string; commission: number | null; configId: string | null }[],
    offersApiData: { id: string; originalPrice: number; newPrice: number | null }[],
  ) {
    const offersWithCommission = []
    for (const offer of offersApiData) {
      const { commission, configId } = affiliationOffers.find((o) => o.id === offer.id)!
      offersWithCommission.push({ ...offer, commission, configId })
    }
    return offersWithCommission
  }

  async getMarketplaceProjectCards(
    input: BasicPaginateInputSchema,
    order: Static<typeof GetMarketplaceProjectCardsParams.properties.order> = 'default',
  ) {
    const { limit, offset } = paginateToLimitOffset(input)

    let featuredOwnerIds: string[] = []
    if (order === 'featuredOwners') {
      featuredOwnerIds = (
        await this.apiDb
          .selectFrom('Users')
          .select(['id'])
          .where('Users.isFeatured', '=', true)
          .execute()
      ).map((o) => o.id)
      if (!featuredOwnerIds.length)
        throw httpErrors.notFound('Cannot find projects with featured owners')
    }

    const configs = await this.db
      .selectFrom('Configs')
      .leftJoin('ProjectAffiliations', 'ProjectAffiliations.configId', 'Configs.id')
      .where('Configs.isActive', '=', true)
      .where('Configs.isOnMarketplace', '=', true)
      .where('Configs.deletedAt', 'is', null)
      .where('Configs.status', '=', 'approved')
      .select((eb) => [
        eb.fn.countAll().over().$castTo<number>().as('total'),
        eb.fn
          .count<number>('ProjectAffiliations.id')
          .filterWhereRef('ProjectAffiliations.configId', '=', 'Configs.id')
          .as('totalRequests'),
        eb.fn
          .count<number>('ProjectAffiliations.id')
          .filterWhereRef('ProjectAffiliations.configId', '=', 'Configs.id')
          .filterWhere('ProjectAffiliations.ownerApprovalStatus', '=', 'approved')
          .as('approvedRequests'),
        'Configs.id',
        'Configs.thumbnail',
        'Configs.tags',
        'Configs.config',
        'Configs.ownerId',
        'Configs.projectId',
        'Configs.isFeatured',
        jsonArrayFrom(
          eb
            .selectFrom('Offers')
            .select(['Offers.id', 'Offers.commission', 'Offers.configId'])
            .where('Offers.isActive', '=', true)
            .where('Offers.deletedAt', 'is', null)
            .whereRef('Configs.id', '=', 'Offers.configId'),
        ).as('offers'),
      ])
      .$if(order === 'default', (eb) => eb.orderBy('Configs.createdAt', 'asc'))
      .$if(order === 'newest', (eb) =>
        eb.orderBy('Configs.createdAt', 'desc').orderBy('Configs.createdAt', 'asc'),
      )
      .$if(order === 'popular', (eb) =>
        eb.orderBy('totalRequests', 'desc').orderBy('Configs.createdAt', 'asc'),
      )
      .$if(order === 'mostAffiliates', (eb) =>
        eb.orderBy('approvedRequests', 'desc').orderBy('Configs.createdAt', 'asc'),
      )
      .$if(order === 'featuredProjects', (eb) =>
        eb.where('Configs.isFeatured', '=', true).orderBy('Configs.createdAt', 'asc'),
      )
      .$if(order === 'featuredOwners' && !!featuredOwnerIds.length, (eb) =>
        eb.where('Configs.ownerId', 'in', featuredOwnerIds).orderBy('Configs.createdAt', 'asc'),
      )
      .limit(limit)
      .offset(offset)
      .groupBy('Configs.id')
      .execute()

    this.db.fixInnerSnakeCase(configs, 'offers')

    if (!configs.length) {
      throw httpErrors.notFound('Project cards not found for the given criteria')
    }

    const affiliationOffers = []
    for (const config of configs) {
      affiliationOffers.push(...config.offers)
    }

    let offers: {
      commission: number | null
      configId: string | null
      id: string
      originalPrice: number
      newPrice: number | null
    }[] = []

    if (affiliationOffers.length) {
      const offersApiData = await this.productsDb
        .selectFrom('Offers')
        .select(['Offers.id', 'Offers.originalPrice', 'Offers.newPrice'])
        .where(
          'Offers.id',
          'in',
          affiliationOffers.map((o) => o.id),
        )
        .where('Offers.deletedAt', 'is', null)
        .execute()

      offers = this.insertOfferCommissions(affiliationOffers, offersApiData)
    }

    const projects = await this.apiDb
      .selectFrom('Projects')
      .leftJoin('Users', 'Users.id', 'Projects.ownerId')
      .select([
        'Projects.id as projectId',
        'Projects.name as projectName',
        'Users.firstName as ownerFirstName',
        'Users.lastName as ownerLastName',
      ])
      .where(
        'Projects.id',
        'in',
        configs.map((c) => c.projectId),
      )
      .where('Projects.deletedAt', 'is', null)
      .execute()

    return paginate(
      configs.map((config) => {
        const { ownerFirstName, ownerLastName, projectId, projectName } = projects.find(
          (p) => p.projectId === config.projectId,
        )!
        const configRelatedOffers = offers.length
          ? offers.filter((o) => o.configId === config?.id)
          : []
        const content = {
          products: !!configRelatedOffers.length,
          pages: !!config?.config?.pages.length,
          funnels: !!config?.config?.funnels.length,
          flows: !!config?.config?.flows.length,
          cloakers: !!config?.config?.cloakers.length,
          assets: !!config?.config?.assets.length,
        }
        const card: ProjectCardSchema = {
          projectId,
          projectName,
          ownerName: `${ownerFirstName} ${ownerLastName}`,
          thumbnail: config?.thumbnail ?? null,
          offersQuantity: configRelatedOffers.length,
          mininumCommission: configRelatedOffers.length
            ? this.calculateMininumCommission(configRelatedOffers)
            : 0,
          content,
        }
        return card
      }),
      configs?.[0]?.total || 0,
      input.perPage,
    )
  }
}
