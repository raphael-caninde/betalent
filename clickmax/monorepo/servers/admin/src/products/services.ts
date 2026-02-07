import type { ApiKyselyDb } from '@clickmax/models/api'
import { paginate, paginateToLimitOffset } from '@clickmax/models/base'
import type { ProductsKyselyDb } from '@clickmax/models/products'
import { ProductsQueries } from '@clickmax/models/products'
import { httpErrors } from '@fastify/sensible'
import type { FastifyBaseLogger, FastifyInstance } from 'fastify'
import { sql } from 'kysely'
import { jsonArrayFrom } from 'kysely/helpers/postgres'
import type { AdminDispatcher } from '../events/plugin.js'
import { definedInProd } from '../util/assert.js'
import { Env } from '../util/environment.js'
import type {
  AggregatorsRequest,
  GetProductRequest,
  GetProductResponse,
  UpdateProductRequest,
} from './models.js'

export class ProductsService {
  constructor(
    private db: ProductsKyselyDb,
    private apiDb: ApiKyselyDb,
    private logger: FastifyInstance['log'],
    private dispatcher = definedInProd<AdminDispatcher>('dispatcher'),
  ) {}

  async aggregators(dateFilter?: AggregatorsRequest['dateFilter'], ownerId?: string) {
    const filter = dateFilter && this.dateFilter(dateFilter)

    const response = await this.db
      .selectFrom('Offers')
      .select(({ fn }) => [
        'status',
        fn.count<number>('Offers.id').as('total'),
        fn
          .count('Offers.pendingModeration')
          .filterWhere('pendingModeration', '=', true)
          .as('pendingModerationCount'),
      ])
      .where((eb) =>
        eb.and([eb('Offers.deletedAt', 'is', null), eb('Offers.status', '!=', 'incomplete')]),
      )
      .$if(!!ownerId, (query) => query.where('Offers.ownerId', '=', ownerId!))
      .$if(!!filter, (query) => query.where('createdAt', '>=', filter!.createdAt.$gte))
      .$if(!!filter, (query) => query.where('createdAt', '<', filter!.createdAt.$lt))
      .groupBy('status')
      .execute()

    return response.reduce(
      (acc, { status, total, pendingModerationCount }) => {
        acc[status] = total
        acc.pendingModeration += Number(pendingModerationCount)

        return acc
      },
      {
        pending: 0,
        refused: 0,
        blocked: 0,
        approved: 0,
        incomplete: 0,
        archived: 0,
        pendingModeration: 0,
      },
    )
  }

  async getProducts(
    { page, perPage, status, name, dateFilter, orderBy, pendingModeration }: GetProductRequest,
    ownerId?: string,
  ) {
    const { limit, offset } = paginateToLimitOffset({ page, perPage })
    const filter = dateFilter && this.dateFilter(dateFilter)

    const emptyResponse = paginate([], 0, perPage)

    let ownerIds: string[] = []
    if (name) {
      const matchingUsers = await this.apiDb
        .selectFrom('Users')
        .select(['id'])
        .where((eb) =>
          eb.or([
            eb('firstName', 'ilike', `%${name}%`),
            eb('lastName', 'ilike', `%${name}%`),
            eb(eb.fn('concat', ['firstName', sql.lit(' '), 'lastName']), 'ilike', `%${name}%`),
          ]),
        )
        .execute()

      ownerIds = matchingUsers.map((user) => user.id)
    }

    const offers = await this.db
      .selectFrom('Offers')
      .select(({ fn, eb }) => [
        fn.countAll<number>().over().as('total'),
        'id',
        'name as product',
        'createdAt',
        'ownerId',
        'originalPrice',
        'newPrice',
        'status',
        'salesCount',
        'firstSaleAt',
        'moderatedAt',
        'pendingModeration',
        eb
          .case()
          .when(eb('newPrice', 'is not', null))
          .then(eb.ref('newPrice'))
          .else(eb.ref('originalPrice'))
          .end()
          .as('price'),
        eb
          .case()
          .when(eb('status', '=', 'pending'))
          .then(0)
          .when(eb('status', '=', 'refused'))
          .then(1)
          .when(eb('status', '=', 'approved'))
          .then(2)
          .when(eb('status', '=', 'blocked'))
          .then(3)
          .else(4)
          .end()
          .as('status_priority'),
      ])
      .where((eb) =>
        eb.and([eb('Offers.deletedAt', 'is', null), eb('Offers.status', '!=', 'incomplete')]),
      )
      .$if(!!status && status.length > 0, (qb) => qb.where('status', 'in', status!))
      .$if(!!ownerId, (qb) => qb.where('ownerId', '=', ownerId!))
      .$if(!!filter, (qb) => qb.where('createdAt', '>=', filter!.createdAt.$gte))
      .$if(!!filter, (qb) => qb.where('createdAt', '<', filter!.createdAt.$lt))
      .$if(!!name && !!ownerIds.length, (qb) =>
        qb.where((eb) => eb.or([eb('name', 'ilike', `%${name}%`), eb('ownerId', 'in', ownerIds)])),
      )
      .$if(!!name && !ownerIds.length, (qb) => qb.where('name', 'ilike', `%${name}%`))
      .$if(pendingModeration !== undefined, (qb) =>
        qb.where('pendingModeration', '=', pendingModeration!),
      )
      .limit(limit)
      .offset(offset)
      .$if(!orderBy, (qb) => qb.orderBy('status_priority'))
      .orderBy(ProductsQueries.resolveOrderByExpression(orderBy))
      .execute()

    if (!offers.length) return emptyResponse

    const owners = await this.apiDb
      .selectFrom('Users')
      .select(['id', 'firstName', 'lastName'])
      .where(
        'id',
        'in',
        offers.map((offer) => offer.ownerId),
      )
      .execute()

    return paginate(
      offers.map(({ ownerId, originalPrice, newPrice, ...offer }) => {
        const owner = owners.find((owner) => owner.id === ownerId)

        return {
          ...offer,
          price: newPrice || originalPrice,
          owner: owner ? `${owner.firstName} ${owner.lastName}` : '-',
        }
      }),
      offers[0]!.total,
      perPage,
    )
  }

  async getProduct(id: string): Promise<GetProductResponse> {
    const offer = await this.db
      .selectFrom('Offers')
      .select(({ eb }) => [
        'Offers.ownerId',
        'Offers.name',
        'Offers.originalPrice',
        'Offers.newPrice',
        'Offers.externalUrl',
        'Offers.hash',
        'Offers.type',
        'Offers.description',
        'Offers.refusedReason',
        'Offers.supportEmail',
        jsonArrayFrom(
          eb
            .selectFrom('OfferDeliverables')
            .innerJoin('Deliverables', 'Deliverables.id', 'OfferDeliverables.deliverablesId')
            .select([
              'Deliverables.id',
              'Deliverables.category',
              'Deliverables.url',
              'Deliverables.title',
              'Deliverables.description',
              'Deliverables.type',
              'Deliverables.size',
              'Deliverables.links',
              'Deliverables.event',
              'Deliverables.email',
              'Deliverables.membership',
              'Deliverables.createdAt',
            ])
            .whereRef('OfferDeliverables.offerId', '=', eb.ref('Offers.id'))
            .where('Deliverables.deletedAt', 'is', null),
        ).as('deliverables'),
      ])
      .where('Offers.id', '=', id)
      .executeTakeFirstOrThrow()

    this.db.fixInnerSnakeCase(offer, 'deliverables')

    const deliverables = offer.deliverables
      .map((d) => {
        const baseProps = {
          id: d.id,
          createdAt: d.createdAt,
        }

        switch (d.category) {
          case 'file':
            return {
              ...baseProps,
              url: d.url!,
              title: d.title!,
              description: d.description!,
              type: d.type!,
              size: d.size!,
              category: 'file' as const,
            }

          case 'link':
            return {
              ...baseProps,
              links: d.links,
              category: 'link' as const,
            }

          case 'event':
            return {
              ...baseProps,
              event: d.event,
              url: d.url,
              category: 'event' as const,
            }

          case 'membership':
            return {
              ...baseProps,
              membership: d.membership,
              category: 'membership' as const,
            }

          default:
            return null
        }
      })
      .filter((d) => d !== null)

    const [user, aggregators] = await Promise.all([
      this.apiDb
        .selectFrom('Users')
        .select(['firstName', 'lastName'])
        .where('id', '=', offer.ownerId)
        .executeTakeFirstOrThrow(),

      this.aggregators(undefined, offer.ownerId),
    ])

    const offerData = {
      ...offer,
      deliverables: !offer.externalUrl ? deliverables : [],
      internalUrl: !offer.externalUrl ? `${Env.VITE_PAYMENTS_BASE_URL}/${offer.hash}` : undefined,
      owner: `${user.firstName} ${user.lastName}`,
      aggregators,
    }

    this.logger?.error({ offerData }, 'Product returned data')

    return offerData
  }

  async updateProduct(
    id: string,
    dto: UpdateProductRequest,
    moderatorId: string,
    logger: FastifyBaseLogger | null,
  ) {
    const offer = await this.db
      .updateTable('Offers')
      .set({
        refusedReason: dto.refusedReason?.join(', '),
        status: dto.status,
        internalNotes: dto.internalNotes,
        moderatorId,
        moderatedAt: sql`COALESCE("moderated_at", NOW())`,
        pendingModeration: false,
      })
      .where('id', '=', id)
      .returning(['id', 'ownerId', 'name'])
      .executeTakeFirstOrThrow()

    // Um pouco mais de código do que usar um includes mas assim temos type narrowing
    if (dto.status !== 'approved' && dto.status !== 'refused' && dto.status !== 'pending') {
      return true
    }

    const owner = await this.apiDb
      .selectFrom('Users')
      .select(['id', 'email', 'firstName'])
      .where('id', '=', offer.ownerId)
      .executeTakeFirstOrThrow()

    const emailType = {
      approved: 'cm-product-approved-template',
      refused: 'cm-refused-product-template-with-reason',
      pending: 'cm-product-under-review-template',
    } as const

    const model = {
      productName: offer.name,
      firstTwoLettersProductName: offer.name.slice(0, 2),
      helpCenter: Env.CLICKMAX_HELP_CENTER_URL,
      termsAndPolicies: Env.CLICKMAX_TERMS_AND_POLICIES,
      email: owner.email,
      refusedReason: dto.refusedReason?.join(', ') || '',
      name: owner.firstName,
    }

    void this.dispatcher?.dispatch(
      'hermes.send.template.email.v1',
      {
        to: owner.email,
        template: {
          alias: emailType[dto.status],
          model,
        },
      },
      {
        logger,
        mode: 'realtime',
      },
    )

    return true
  }

  dateFilter(dateFilter: AggregatorsRequest['dateFilter']) {
    const filter: Record<string, any> = {}
    const currentDate = new Date()

    let startDate: Date
    let endDate: Date

    switch (dateFilter) {
      case 'today':
        startDate = new Date(
          Date.UTC(
            currentDate.getUTCFullYear(),
            currentDate.getUTCMonth(),
            currentDate.getUTCDate(),
          ),
        )
        endDate = new Date(
          Date.UTC(
            currentDate.getUTCFullYear(),
            currentDate.getUTCMonth(),
            currentDate.getUTCDate() + 1,
          ),
        )
        break
      case 'last15Days':
        endDate = new Date(
          Date.UTC(
            currentDate.getUTCFullYear(),
            currentDate.getUTCMonth(),
            currentDate.getUTCDate(),
          ),
        )
        startDate = new Date(
          Date.UTC(endDate.getUTCFullYear(), endDate.getUTCMonth(), endDate.getUTCDate() - 15),
        )
        break
      case 'last30Days':
        endDate = new Date(
          Date.UTC(
            currentDate.getUTCFullYear(),
            currentDate.getUTCMonth(),
            currentDate.getUTCDate(),
          ),
        )
        startDate = new Date(
          Date.UTC(endDate.getUTCFullYear(), endDate.getUTCMonth(), endDate.getUTCDate() - 30),
        )
        break
      case 'lastYear':
        endDate = new Date(
          Date.UTC(
            currentDate.getUTCFullYear(),
            currentDate.getUTCMonth(),
            currentDate.getUTCDate(),
          ),
        )
        startDate = new Date(Date.UTC(endDate.getUTCFullYear() - 1, 0, 1))
        break
      default:
        throw httpErrors.badRequest(`Invalid date filter: ${dateFilter}`)
    }

    filter.createdAt = {
      $gte: startDate,
      $lt: endDate,
    }

    return filter
  }
}
