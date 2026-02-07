import { fromShortenToUUID, shortenId } from '@clickmax/api-utils'
import type { AffiliatesKyselyDb, AffiliationSchema } from '@clickmax/models/affiliates'
import type { ApiKyselyDb } from '@clickmax/models/api'
import {
  type BasicPaginateInputSchema,
  paginate,
  paginateToLimitOffset,
} from '@clickmax/models/base'
import type { CrmKyselyDb } from '@clickmax/models/crm'
import type { FunnelsKyselyDb } from '@clickmax/models/funnels'
import {
  type CoproductionSplits,
  type PaymentsDb,
  type PaymentsKyselyDb,
  PaymentsQueries,
} from '@clickmax/models/payments'
import type { OfferSchema, ProductsDb, ProductsKyselyDb } from '@clickmax/models/products'
import type { FastifyQueues } from '@clickmax/queues'
import type { StorageS3 } from '@clickmax/storage'
import { httpErrors } from '@fastify/sensible'
import type { Static } from '@sinclair/typebox'
import type { FastifyBaseLogger } from 'fastify'
import type { Redis } from 'ioredis'
import type {
  ExpressionWrapper,
  OrderByDirectionExpression,
  OrderByExpression,
  SqlBool,
  Transaction,
} from 'kysely'
import { jsonArrayFrom } from 'kysely/helpers/postgres'
import Stripe from 'stripe'
import type { CardSchema } from '../cards/models.js'
import type { CheckoutService } from '../checkout/services.js'
import type { PaymentsEventDispatcher } from '../events/dispatcher.js'
import type { GatewayProvider } from '../gateways/providers/base.js'
import { getGatewayProvider } from '../gateways/providers/factory.js'
import type { LeadService } from '../leads/services.js'
import type { SplitService } from '../splits/services.js'
import type { TransactionService } from '../transactions/services.js'
import { defaultCurrency } from '../util/configs.js'
import { csvCell } from '../util/csv-value.js'
import { Env } from '../util/environment.js'
import { formatAddress } from '../util/formatAddress.js'
import type {
  FirstOrCreateRecurrence,
  GetSubscriptionsQuerystring,
  RecreateTransaction,
  SubscriptionsExportCsv,
  SuggestionQuerySchema,
} from './models.js'

export class SubscriptionService {
  private stripe: Stripe
  private getDispatcher: () => PaymentsEventDispatcher

  constructor(
    private db: PaymentsKyselyDb,
    private productsDb: ProductsKyselyDb,
    private split: SplitService,
    private queues: FastifyQueues,
    private redis: Redis,
    private s3: StorageS3,
    private logger: FastifyBaseLogger,
    private leadService: LeadService,
    private funnelsDb: FunnelsKyselyDb,
    private crmDb: CrmKyselyDb,
    private apiDb: ApiKyselyDb,
    private transactionService: TransactionService,
    private affiliatesDb: AffiliatesKyselyDb,
    private checkoutService: CheckoutService,
    getDispatcher: () => PaymentsEventDispatcher,
  ) {
    this.getDispatcher = getDispatcher
    this.stripe = new Stripe(Env.CLICKMAX_STRIPE_API_SECRET_KEY)
  }

  private resolveOrderByExpression(column: string, order: string) {
    const expression: OrderByExpression<PaymentsDb, 'Subscriptions', OrderByDirectionExpression>[] =
      []
    const orders = order?.split(',')
    column.split(',').forEach((value, index) => {
      expression.push(
        `${value} ${orders![index]}` as OrderByExpression<
          PaymentsDb,
          'Subscriptions',
          OrderByDirectionExpression
        >,
      )
    })
    return expression
  }

  async firstOrCreateRecurrence(dto: FirstOrCreateRecurrence) {
    let recurrence = await this.db
      .selectFrom('Recurrences')
      .selectAll()
      .where('Recurrences.sellerId', '=', dto.sellerId)
      .where('Recurrences.offerId', '=', dto.offerId)
      .where('Recurrences.amount', '=', dto.amount)
      .where('Recurrences.setupAmount', '=', dto.setupAmount)
      .where('Recurrences.frequency', '=', dto.frequency)
      .where('Recurrences.interval', '=', dto.interval)
      .where('Recurrences.duration', '=', dto.duration)
      .where('Recurrences.tolerancePeriod', '=', dto.tolerancePeriod)
      .where('Recurrences.gracePeriod', '=', dto.gracePeriod)
      .executeTakeFirst()

    if (!recurrence) {
      recurrence = await this.db
        .insertInto('Recurrences')
        .values(dto)
        .returningAll()
        .executeTakeFirstOrThrow()
    }

    return recurrence
  }

  async firstOrCreateGatewayRecurrence(
    provider: GatewayProvider,
    recurrenceDto: FirstOrCreateRecurrence,
    name: string,
    description: string,
    gatewayId: string,
    dbOrTrx: PaymentsKyselyDb | Transaction<PaymentsDb> = this.db,
  ) {
    const recurrence = await this.firstOrCreateRecurrence(recurrenceDto)

    let gatewayRecurrence = await dbOrTrx
      .selectFrom('GatewayRecurrences')
      .selectAll()
      .where('GatewayRecurrences.recurrenceId', '=', recurrence.id)
      .where('GatewayRecurrences.gatewayId', '=', gatewayId)
      .executeTakeFirst()

    if (!gatewayRecurrence) {
      const { id: externalId, status } = await provider.createRecurrencePlan({
        ...recurrenceDto,
        gracePeriod: 0,
        name,
        description,
      })

      gatewayRecurrence = await dbOrTrx
        .insertInto('GatewayRecurrences')
        .values({
          gatewayId,
          status,
          recurrenceId: recurrence.id,
          externalId,
        })
        .returningAll()
        .executeTakeFirstOrThrow()
    }

    return gatewayRecurrence
  }

  async firstOrCreateInternalGatewayRecurrence(
    recurrenceDto: FirstOrCreateRecurrence,
    gatewayId: string,
    gatewayName: string,
  ) {
    const recurrence = await this.firstOrCreateRecurrence(recurrenceDto)

    let gatewayRecurrence = await this.db
      .selectFrom('GatewayRecurrences')
      .selectAll()
      .where('GatewayRecurrences.recurrenceId', '=', recurrence.id)
      .where('GatewayRecurrences.gatewayId', '=', gatewayId)
      .executeTakeFirst()

    if (!gatewayRecurrence) {
      gatewayRecurrence = await this.db
        .insertInto('GatewayRecurrences')
        .values({
          gatewayId,
          status: 'active',
          recurrenceId: recurrence.id,
          externalId: gatewayName,
        })
        .returningAll()
        .executeTakeFirstOrThrow()
    }

    return gatewayRecurrence
  }

  private calculeClickmaxFee(value: number) {
    return value * 0.06
  }

  async getSubscriptionDetails(subscriptionId: string) {
    type Status = 'active' | 'canceled'

    const subscription = await this.db
      .selectFrom('Sellers')
      .innerJoin('Recurrences', 'Recurrences.sellerId', 'Sellers.id')
      .innerJoin('GatewayRecurrences', 'GatewayRecurrences.recurrenceId', 'Recurrences.id')
      .innerJoin('Subscriptions', 'Subscriptions.gatewayRecurrenceId', 'GatewayRecurrences.id')
      .innerJoin('GatewayBuyers', 'Subscriptions.gatewayBuyerId', 'GatewayBuyers.id')
      .innerJoin('Buyers', 'GatewayBuyers.buyerId', 'Buyers.id')
      .leftJoin('Trackings', 'Trackings.id', 'Subscriptions.trackingId')
      .where('Subscriptions.id', '=', subscriptionId)
      .where('Sellers.deletedAt', 'is', null)
      .select(({ eb, fn }) => [
        fn.countAll().over().$castTo<number>().as('total'),
        'Subscriptions.id',
        'Subscriptions.status',
        'Recurrences.frequency',
        'Recurrences.createdAt',
        'Recurrences.offerId',
        'Recurrences.gracePeriod',
        'Recurrences.amount as value',
        'Buyers.name',
        'Buyers.id as buyerId',
        'Buyers.email',
        'Buyers.document',
        'Buyers.telephone',
        'Buyers.leadId as leadId',
        'Subscriptions.updatedAt',
        eb
          .selectFrom('Transactions')
          .select('Transactions.createdAt')
          .whereRef('Transactions.subscriptionId', '=', 'Subscriptions.id')
          .orderBy('Transactions.createdAt', 'desc')
          .limit(1)
          .as('lastTransaction'),
      ])
      .executeTakeFirstOrThrow()

    const offer = await this.productsDb
      .selectFrom('Offers')
      .where('id', '=', subscription.offerId)
      .select('name')
      .executeTakeFirstOrThrow()

    let nextDate: Date
    if (subscription.lastTransaction) {
      nextDate = new Date()
      nextDate.setDate(nextDate.getDate() + 1)
      while (nextDate.getDate() !== new Date(subscription.lastTransaction).getDate()) {
        nextDate.setDate(nextDate.getDate() + 1)
      }
    } else {
      nextDate = new Date(subscription.createdAt)
      nextDate.setDate(nextDate.getDate() + subscription.gracePeriod)
    }

    const [transactions, userInfo, lead] = await Promise.all([
      this.db
        .selectFrom('Transactions')
        .where('Transactions.subscriptionId', '=', subscription.id)
        .select([
          'id',
          'amount as value',
          'status',
          'createdAt',
          'offerId',
          'type as method',
          'installments',
        ])
        .execute(),
      this.apiDb
        .selectFrom('UserInfos')
        .where('id', '=', subscription.buyerId)
        .select(['UserInfos.birthDate'])
        .executeTakeFirst(),
      this.crmDb
        .selectFrom('Leads')
        .where('email', '=', subscription.email)
        .select('id')
        .executeTakeFirst(),
    ])

    const transactionsIds = transactions.map(({ id }) => id)

    const [affiliations, coproductions] =
      transactionsIds.length > 0
        ? await Promise.all([
            this.db
              .selectFrom('Transactions')
              .innerJoin('AffiliateSplits', 'AffiliateSplits.transactionId', 'Transactions.id')
              .innerJoin('GatewaySellers', 'GatewaySellers.id', 'AffiliateSplits.gatewaySellerId')
              .innerJoin('Sellers', 'GatewaySellers.sellerId', 'Sellers.id')
              .select(['AffiliateSplits.amount', 'Transactions.id as transactionId'])
              .where('Transactions.id', 'in', transactionsIds)
              .where('Sellers.deletedAt', 'is', null)
              .where('GatewaySellers.deletedAt', 'is', null)
              .execute(),
            this.db
              .selectFrom('Transactions')
              .innerJoin(
                'CoproductionSplits',
                'CoproductionSplits.transactionId',
                'Transactions.id',
              )
              .innerJoin(
                'GatewaySellers',
                'GatewaySellers.id',
                'CoproductionSplits.gatewaySellerId',
              )
              .innerJoin('Sellers', 'GatewaySellers.sellerId', 'Sellers.id')
              .select(['CoproductionSplits.amount', 'Transactions.id as transactionId'])
              .where('Transactions.id', 'in', transactionsIds)
              .where('Sellers.deletedAt', 'is', null)
              .where('GatewaySellers.deletedAt', 'is', null)
              .execute(),
          ])
        : []

    const ltv = transactions.reduce(
      (acc, transaction) => (acc + transaction.status === 'paid' ? transaction.value : 0),
      0,
    )

    const offersIds = transactions.map((transaction) => transaction.offerId).filter(Boolean)

    const offers =
      offersIds.length > 0
        ? await this.productsDb
            .selectFrom('Offers')
            .innerJoin('Products', 'Offers.productId', 'Products.id')
            .select(['Offers.id', 'Offers.name'])
            .where('Offers.id', 'in', offersIds)
            .where((eb) => eb.ref('Offers.additionalInfo', '->').key('plan'), 'is not', null)
            .execute()
        : []

    const affiliationsMap = new Map(
      affiliations?.map((affiliation) => [affiliation.transactionId, affiliation]),
    )

    const transactionsWithOffers = transactions.map(
      ({ id, offerId, status, value, method, createdAt, installments }) => {
        const offer = offers.find(({ id }) => id === offerId)

        const totalValue =
          method === 'credit'
            ? this.checkoutService.calculateTotalNetValue(
                value / (installments || 1),
                installments || 1,
              )
            : value

        const clickmaxFee = this.calculateClickmaxFee(totalValue)

        const affiliation = affiliationsMap.get(id)
        const totalCoproduction =
          coproductions?.reduce(
            (acc, { transactionId, amount }) => (transactionId === id ? acc + amount : 0),
            0,
          ) || 0
        const totalFee = clickmaxFee + totalCoproduction + (affiliation?.amount || 0)

        const commission = value - totalFee

        return {
          code: id,
          shortenCode: shortenId(id),
          createdAt,
          offer: offer?.name || '',
          value,
          method,
          status,
          commission,
        }
      },
    )

    return {
      subscription: {
        id: subscription.id,
        shortenCode: shortenId(subscription.id),
        plan: offer.name,
        price: subscription.value,
        frequency: subscription.frequency,
        ltv,
        purchasesCount: transactions.length,
        status: subscription.status as Status,
        activationDate: subscription.createdAt,
        dueDay: nextDate.getDate(),
        lastPurchase: subscription.lastTransaction,
        nextPurchase: nextDate,
        cancelledAt: subscription.status === 'canceled' ? subscription.updatedAt : null,
      },
      buyer: {
        name: subscription.name,
        email: subscription.email,
        telephone: subscription.telephone,
        document: subscription.document,
        leadId: subscription.leadId || lead?.id || null,
        birthDate: userInfo?.birthDate || null,
      },
      purchases: transactionsWithOffers,
    }
  }

  private calculateClickmaxFee(value: number) {
    return value * 0.06
  }

  async getSubscriptionsWithOffers(
    ownerId: string,
    input: BasicPaginateInputSchema,
    filters: {
      filterDate: Date
      range: string
      status?: string
      column?: string
      order?: string
      projectId?: string
      productId?: string
      client?: string
    },
  ) {
    const { limit, offset } = paginateToLimitOffset(input)

    const { filterDate, range, client, productId, status = 'all', column, order } = filters
    const offersFilter = productId
      ? await this.productsDb
          .selectFrom('Offers')
          .select('id')
          .where('Offers.productId', '=', productId)
          .execute()
      : []

    const subscriptions = await this.db
      .selectFrom('Sellers')
      .innerJoin('Recurrences', 'Recurrences.sellerId', 'Sellers.id')
      .innerJoin('GatewayRecurrences', 'GatewayRecurrences.recurrenceId', 'Recurrences.id')
      .innerJoin('Gateways', 'Gateways.id', 'GatewayRecurrences.gatewayId')
      .innerJoin('Subscriptions', 'Subscriptions.gatewayRecurrenceId', 'GatewayRecurrences.id')
      .innerJoin('GatewayBuyers', 'Subscriptions.gatewayBuyerId', 'GatewayBuyers.id')
      .innerJoin('Buyers', 'GatewayBuyers.buyerId', 'Buyers.id')
      .leftJoin('Transactions', 'Transactions.subscriptionId', 'Subscriptions.id')
      .where('Sellers.id', '=', ownerId)
      .where('Sellers.deletedAt', 'is', null)
      .$if(range !== 'all', (b) => b.where('Subscriptions.createdAt', '>=', filterDate))
      .$if(!!client, (b) =>
        b.where((eb) =>
          eb.or([
            eb('Buyers.name', 'like', `%${client}%`),
            eb('Buyers.email', 'like', `%${client}%`),
          ]),
        ),
      )
      .$if(!!productId, (b) =>
        b.where(
          'Transactions.offerId',
          'in',
          offersFilter.map((offer) => offer.id),
        ),
      )
      .$if(status !== 'all', (b) => b.where('Transactions.status', '=', status!))
      .select(({ eb, fn }) => [
        fn.countAll().over().$castTo<number>().as('total'),
        'Subscriptions.id',
        'Subscriptions.status',
        'Recurrences.offerId',
        'Recurrences.gracePeriod',
        'Buyers.name',
        'Buyers.email',
        'Recurrences.amount as value',
        'Subscriptions.createdAt',
        'Gateways.name as gateway',
        jsonArrayFrom(
          eb
            .selectFrom('AffiliateSplits')
            .select('AffiliateSplits.amount')
            .whereRef('Subscriptions.id', '=', 'AffiliateSplits.subscriptionId'),
        ).as('affiliation'),
        jsonArrayFrom(
          eb
            .selectFrom('CoproductionSplits')
            .select('CoproductionSplits.amount')
            .whereRef('Subscriptions.id', '=', 'CoproductionSplits.subscriptionId'),
        ).as('coproductions'),
        eb
          .selectFrom('Transactions')
          .select('Transactions.createdAt')
          .whereRef('Transactions.subscriptionId', '=', 'Subscriptions.id')
          .orderBy('Transactions.createdAt', 'desc')
          .limit(1)
          .as('lastTransaction'),
      ])
      // .distinctOn('Subscriptions.id')
      // .orderBy('Subscriptions.id')
      .orderBy(this.resolveOrderByExpression(column || 'createdAt', order || 'desc'))
      .limit(limit)
      .offset(offset)
      .execute()

    const offerIds = subscriptions.reduce<Array<string>>((acc, { offerId }) => {
      if (!acc.includes(offerId)) {
        acc.push(offerId)
      }

      return acc
    }, [])

    const offers = offerIds.length
      ? await this.productsDb.selectFrom('Offers').selectAll().where('id', 'in', offerIds).execute()
      : []

    return paginate(
      subscriptions.map((subscription) => {
        let nextDate: Date

        if (subscription.lastTransaction) {
          nextDate = new Date()
          nextDate.setDate(nextDate.getDate() + 1)
          while (nextDate.getDate() !== new Date(subscription.lastTransaction).getDate()) {
            nextDate.setDate(nextDate.getDate() + 1)
          }
        } else {
          nextDate = new Date(subscription.createdAt)
          nextDate.setDate(nextDate.getDate() + subscription.gracePeriod)
        }
        return {
          ...subscription,
          nextDueDate: nextDate,
          product: offers.find(({ id }) => id === subscription.offerId)?.name || '-',
          clickmaxFee: this.calculeClickmaxFee(subscription.value),
        }
      }),
      subscriptions?.[0]?.total || 0,
      input.perPage,
    )
  }

  private async getAffiliation(affiliation: {
    commission: number
    affiliateId: string | null
    offerId: string
    hash?: string
    newPrice: number | null
    originalPrice: number
  }) {
    const affiliationSeller = await this.db
      .selectFrom('GatewaySellers')
      .select(['id as gatewaySellerId', 'sellerId', 'externalId'])
      .where('sellerId', '=', affiliation!.affiliateId)
      .where('GatewaySellers.deletedAt', 'is', null)
      .executeTakeFirst()

    const splitRulesAffiliationsPayload = affiliationSeller
      ? {
          sellerExternalId: affiliationSeller?.externalId,
          gatewaySellerId: affiliationSeller?.gatewaySellerId,
          offers: [
            {
              offerId: affiliation.offerId,
              commission: affiliation.commission,
              newPrice: affiliation.newPrice,
              originalPrice: affiliation.originalPrice,
            },
          ],
        }
      : undefined

    return { affiliationSeller, splitRulesAffiliationsPayload }
  }

  private async getCoproductions(
    coproductions: Array<{
      ownerId: string
      commission: number
      offerId: string
      newPrice: number | null
      originalPrice: number
    }>,
  ) {
    const coproductionSellers = await this.db
      .selectFrom('GatewaySellers')
      .select(['id as gatewaySellerId', 'sellerId', 'externalId'])
      .where(
        'sellerId',
        'in',
        coproductions.map((d) => d.ownerId),
      )
      .where('GatewaySellers.deletedAt', 'is', null)
      .execute()

    const splitRulesCoproductionsPayload = coproductionSellers.map((seller) => ({
      sellerExternalId: seller.externalId,
      gatewaySellerId: seller.gatewaySellerId,
      offers: coproductions
        .filter((c) => c.ownerId === seller.sellerId)
        .map((c) => ({
          offerId: c.offerId,
          commission: c.commission,
          newPrice: c.newPrice,
          originalPrice: c.originalPrice,
        })),
    }))

    return { coproductionSellers, splitRulesCoproductionsPayload }
  }

  async createSubscription(
    provider: GatewayProvider,
    recurrenceDto: FirstOrCreateRecurrence,
    offerDto: {
      id: string
      ownerId: string
      name: string
      originalPrice: number
      newPrice: number | null
      isRecurrent: boolean
      description: string | null
      paymentMethods: Static<typeof OfferSchema>['paymentMethods']
    },
    dto: {
      customerExternalId: string
      cardExternalId: string
      cardId: string
      gatewayId: string
      gatewayBuyerId: string
      trackingId: string | undefined
    },
    coproductions: Array<{
      ownerId: string
      commission: number
      offerId: string
      newPrice: number | null
      originalPrice: number
    }>,
    affiliation?: {
      commission: number
      affiliateId: string | null
      offerId: string
      hash: string
      newPrice: number | null
      originalPrice: number
    },
  ) {
    return await this.db.transaction().execute(async (trx) => {
      const { externalId: gatewaySellerExternalId } = await trx
        .selectFrom('GatewaySellers')
        .select(['externalId'])
        .where('sellerId', '=', recurrenceDto.sellerId)
        .where('gatewayId', '=', provider.id)
        .where('GatewaySellers.deletedAt', 'is', null)
        .executeTakeFirstOrThrow()

      let coproductionSellers: Awaited<
        ReturnType<typeof this.getCoproductions>
      >['coproductionSellers'] = []
      let splitRulesCoproductionsPayload: Awaited<
        ReturnType<typeof this.getCoproductions>
      >['splitRulesCoproductionsPayload'] = []

      if (coproductions.length) {
        const response = await this.getCoproductions(coproductions)
        coproductionSellers = response.coproductionSellers
        splitRulesCoproductionsPayload = response.splitRulesCoproductionsPayload
      }

      let affiliationSeller: Awaited<ReturnType<typeof this.getAffiliation>>['affiliationSeller'] =
        undefined
      let splitRulesAffiliationsPayload: Awaited<
        ReturnType<typeof this.getAffiliation>
      >['splitRulesAffiliationsPayload'] = undefined

      if (affiliation) {
        const response = await this.getAffiliation(affiliation)
        affiliationSeller = response.affiliationSeller
        splitRulesAffiliationsPayload = response.splitRulesAffiliationsPayload
      }

      const splitRules = this.split.generateTransactionSplitRules(
        [
          {
            offerId: offerDto.id,
            newPrice: offerDto.newPrice,
            originalPrice: offerDto.originalPrice,
          },
        ],
        gatewaySellerExternalId,
        splitRulesCoproductionsPayload,
        splitRulesAffiliationsPayload,
        recurrenceDto.amount,
      )

      const gatewayRecurrence = await this.firstOrCreateGatewayRecurrence(
        provider,
        recurrenceDto,
        offerDto.name,
        offerDto.description || '',
        dto.gatewayId,
        trx,
      )

      const paymentAlreadyExists = await trx
        .selectFrom('Subscriptions')
        .innerJoin(
          'GatewayRecurrences',
          'GatewayRecurrences.id',
          'Subscriptions.gatewayRecurrenceId',
        )
        .innerJoin('Recurrences', 'Recurrences.id', 'GatewayRecurrences.recurrenceId')
        .select(['Subscriptions.id'])
        .where('Subscriptions.gatewayBuyerId', '=', dto.gatewayBuyerId)
        .where('Subscriptions.gatewayRecurrenceId', '=', gatewayRecurrence.id)
        .where('Recurrences.offerId', '=', recurrenceDto.offerId)
        .where('Subscriptions.status', '=', 'active')
        .where('Subscriptions.createdAt', '>=', new Date(new Date().setHours(0, 0, 0, 0)))
        .executeTakeFirst()

      if (paymentAlreadyExists) {
        throw httpErrors.conflict('Payment already exists')
      }

      const subscription = await provider.createRecurrenceSubscription({
        customerId: dto.customerExternalId,
        cardId: dto.cardExternalId,
        dueDate: new Date(new Date().setDate(new Date().getDate() + recurrenceDto.gracePeriod)),
        expirationDate: new Date(new Date().setFullYear(new Date().getFullYear() + 5)),
        recurrenceId: gatewayRecurrence.externalId,
      })

      const subscriptionDb = await trx
        .insertInto('Subscriptions')
        .values({
          gatewayBuyerId: dto.gatewayBuyerId,
          gatewayRecurrenceId: gatewayRecurrence.id,
          externalId: subscription.id,
          status: subscription.status,
          gatewayBuyerCardId: dto.cardId,
          trackingId: dto.trackingId,
        })
        .returning(['id'])
        .executeTakeFirstOrThrow()

      if (coproductions.length) {
        const coproductionsSplits: Array<{
          subscriptionId: CoproductionSplits['subscriptionId']
          transactionId: CoproductionSplits['transactionId']
          gatewaySellerId: CoproductionSplits['gatewaySellerId']
          amount: CoproductionSplits['amount']
          commission: CoproductionSplits['commission']
          status: CoproductionSplits['status']
        }> = []

        for (const coproductionSeller of coproductionSellers) {
          const amount = splitRules.find(
            ({ sellerId, type }) =>
              sellerId === coproductionSeller.externalId && type === 'coproduction',
          )!.splitValue

          coproductionsSplits.push({
            subscriptionId: subscriptionDb.id,
            transactionId: null,
            gatewaySellerId: coproductionSeller.gatewaySellerId,
            amount,
            commission: Math.floor((amount / recurrenceDto.amount) * 100),
            status: 'completed' as const,
          })
        }
        await trx.insertInto('CoproductionSplits').values(coproductionsSplits).execute()
      }

      if (affiliation) {
        const amount = splitRules.find(
          ({ sellerId, type }) =>
            sellerId === affiliationSeller?.externalId && type === 'affiliation',
        )!.splitValue

        await trx
          .insertInto('AffiliateSplits')
          .values({
            subscriptionId: subscriptionDb.id,
            gatewaySellerId: affiliationSeller!.gatewaySellerId,
            amount,
            commission: Math.floor((amount / recurrenceDto.amount) * 100),
          })
          .execute()
      }

      return { id: subscriptionDb.id, status: subscription.status, type: 'subscription' as const }
    })
  }

  async updateSubscriptionStatusByExternalId(
    externalId: string,
    status: string,
    log: FastifyBaseLogger | null,
  ) {
    const dispatcher = this.getDispatcher()

    const currentSubscription = await this.db
      .selectFrom('Subscriptions')
      .innerJoin('GatewayBuyers', 'GatewayBuyers.id', 'Subscriptions.gatewayBuyerId')
      .innerJoin('Buyers', 'Buyers.id', 'GatewayBuyers.buyerId')
      .innerJoin('GatewayRecurrences', 'GatewayRecurrences.id', 'Subscriptions.gatewayRecurrenceId')
      .innerJoin('Gateways', 'Gateways.id', 'GatewayRecurrences.gatewayId')
      .innerJoin('Recurrences', 'Recurrences.id', 'GatewayRecurrences.recurrenceId')
      .select([
        'Subscriptions.id as subscriptionId',
        'Subscriptions.status',
        'Buyers.email',
        'Buyers.name',
        'Buyers.document',
        'Buyers.telephone',
        'Buyers.id as buyerId',
        'Buyers.address',
        'Recurrences.offerId',
        'Recurrences.id as recurrenceId',
        'Recurrences.frequency as recurrenceFrequency',
        'Recurrences.interval as recurrenceInterval',
        'Recurrences.duration as recurrenceDuration',
        'Recurrences.tolerancePeriod as recurrenceTolerancePeriod',
        'Recurrences.gracePeriod as recurrenceGracePeriod',
        'Recurrences.amount as recurrenceAmount',
        'Recurrences.setupAmount as recurrenceSetupAmount',
        'Recurrences.sellerId as recurrenceSellerId',
        'Recurrences.createdAt as recurrenceCreatedAt',
        'Recurrences.updatedAt as recurrenceUpdatedAt',
        'Gateways.name as gatewayName',
      ])
      .where('Subscriptions.externalId', '=', externalId)
      .executeTakeFirstOrThrow()

    this.logger.debug({ currentSubscription }, 'updateSubscriptionStatusByExternalId')

    await this.db
      .updateTable('Subscriptions')
      .set({
        status,
        updatedAt: new Date(),
      })
      .where('externalId', '=', externalId)
      .execute()

    const offer = await this.productsDb
      .selectFrom('Offers')
      .innerJoin('Products', 'Products.id', 'Offers.productId')
      .select((eb) => [
        eb
          .ref('Offers.additionalInfo')
          .$castTo<{ plan?: { type?: string; feature?: string } } | null>()
          .as('additionalInfo'),
        'Offers.ownerId',
        'Offers.name',
        'Offers.originalPrice',
        'Offers.newPrice',
        'Products.projectId',
        'Products.id as productId',
      ])
      .where('Offers.id', '=', currentSubscription.offerId)
      .executeTakeFirstOrThrow()

    await this.redis.del(`{clickmax-accounts}:user:${currentSubscription.buyerId}`)

    const lead = await this.leadService.getOrCreateLead(
      {
        ownerId: offer.ownerId,
        projectId: offer.projectId,
        email: currentSubscription.email,
        fullName: currentSubscription.name,
        telephone: currentSubscription.telephone,
        buyerId: currentSubscription.buyerId,
      },
      log,
    )

    if (currentSubscription?.status !== status && status === 'canceled') {
      void dispatcher.dispatch(
        'checkout.subscription.canceled.v1',
        {
          buyerId: currentSubscription.buyerId,
          offerId: currentSubscription.offerId,
          ownerId: offer.ownerId,
          projectId: offer.projectId,
          subscriptionId: currentSubscription.subscriptionId,
          leadId: lead.id,
        },
        { logger: log, mode: 'realtime' },
      )

      void dispatcher.dispatch(
        'hermes.send.template.email.v1',
        {
          to: currentSubscription.email,
          template: {
            alias: 'cm-canceled-subscription-template',
            model: {
              email: currentSubscription.email,
              linkSeeDetails: new URL(
                '/-/settings/profile/plans',
                Env.VITE_USER_BASE_URL,
              ).toString(),
            },
          },
        },
        {
          logger: log,
          mode: 'realtime',
        },
      )

      this.queues.webhook.add(
        'outgoingIngest',
        {
          ownerId: offer.ownerId,
          trigger: 'SUBSCRIPTION_CANCELLED',
          body: {
            buyerId: currentSubscription.buyerId,
            leadId: lead.id,
            email: currentSubscription.email,
            name: currentSubscription.name,
            document: currentSubscription.document,
            telephone: `${currentSubscription.telephone.countryCode}${currentSubscription.telephone.areaCode}${currentSubscription.telephone.number}`,
            city: currentSubscription.address.city,
            state: currentSubscription.address.state,
            country: currentSubscription.address.country,
            address: formatAddress(currentSubscription.address),
            productName: offer.name,
            price: offer.newPrice || offer.originalPrice,
            subscriptionStatus: currentSubscription.status,
            subscriptionId: currentSubscription.subscriptionId,
            offerId: currentSubscription.offerId,
            productId: offer.productId,
            frequency: currentSubscription.recurrenceFrequency,
            gateway: currentSubscription.gatewayName,
            cancelledDate: new Date().toISOString(),
          },
        },
        {
          attempts: 1,
        },
      )

      if (
        offer.additionalInfo?.plan?.type === 'addon' &&
        offer.additionalInfo?.plan?.feature === 'whatsapp'
      ) {
        void dispatcher.dispatch(
          'hermes.whatsapp.unregister.instance.v1',
          {
            ownerId: currentSubscription.buyerId,
          },
          { logger: log, mode: 'realtime' },
        )
      }
    }

    if (
      status === 'active' &&
      offer.additionalInfo?.plan?.type === 'addon' &&
      offer.additionalInfo?.plan?.feature === 'whatsapp'
    ) {
      void dispatcher.dispatch(
        'hermes.whatsapp.register.instance.v1',
        {
          ownerId: currentSubscription.buyerId,
        },
        { logger: log, mode: 'realtime' },
      )
    }

    if ([Env.OUTSIDER_OFFER_ID].includes(currentSubscription.offerId)) {
      const payload = {
        id: currentSubscription.subscriptionId,
        name: currentSubscription.name,
        email: currentSubscription.email,
        cpf: currentSubscription.document,
        telephone: currentSubscription.telephone,
        offerId: currentSubscription.offerId,
        recurrence: {
          id: currentSubscription.recurrenceId,
          frequency: currentSubscription.recurrenceFrequency,
          interval: currentSubscription.recurrenceInterval,
          duration: currentSubscription.recurrenceDuration,
          tolerancePeriod: currentSubscription.recurrenceTolerancePeriod,
          gracePeriod: currentSubscription.recurrenceGracePeriod,
          amount: currentSubscription.recurrenceAmount,
          setupAmount: currentSubscription.recurrenceSetupAmount,
          sellerId: currentSubscription.recurrenceSellerId,
          offerId: currentSubscription.offerId,
          createdAt: currentSubscription.recurrenceCreatedAt,
          updatedAt: currentSubscription.recurrenceUpdatedAt,
        },
      }

      this.logger.debug({ payload }, 'updateSubscriptionStatusByExternalId')

      this.queues.plan.add('outsiderSubscription', {
        payload,
        status,
      })
    }
  }

  async getSubscriptionById(subscriptionId: string) {
    return this.db
      .selectFrom('Subscriptions')
      .innerJoin('GatewayRecurrences', 'GatewayRecurrences.id', 'Subscriptions.gatewayRecurrenceId')
      .innerJoin('Gateways', 'Gateways.id', 'GatewayRecurrences.gatewayId')
      .select(['Gateways.name', 'Gateways.externalId as gatewayExternalId'])
      .where('Subscriptions.id', '=', subscriptionId)
      .executeTakeFirstOrThrow()
  }

  async getSubscriptionsByBuyerId(buyerId: string, sellerId?: string) {
    return this.db
      .selectFrom('Subscriptions')
      .innerJoin('GatewayBuyers', 'GatewayBuyers.id', 'Subscriptions.gatewayBuyerId')
      .innerJoin('GatewayRecurrences', 'GatewayRecurrences.id', 'Subscriptions.gatewayRecurrenceId')
      .innerJoin('Recurrences', 'Recurrences.id', 'GatewayRecurrences.recurrenceId')
      .innerJoin('GatewaySellers', (join) =>
        join
          .onRef('GatewaySellers.sellerId', '=', 'Recurrences.sellerId')
          .onRef('GatewaySellers.gatewayId', '=', 'GatewayRecurrences.gatewayId'),
      )
      .innerJoin('Gateways', 'Gateways.id', 'GatewayRecurrences.gatewayId')
      .leftJoin('GatewayBuyerCards', 'GatewayBuyerCards.id', 'Subscriptions.gatewayBuyerCardId')
      .select([
        'Subscriptions.id',
        'Subscriptions.createdAt',
        'Subscriptions.reason',
        'Subscriptions.externalId as subscriptionExternalId',
        'GatewayRecurrences.externalId',
        'Recurrences.offerId',
        'Recurrences.gracePeriod',
        'Recurrences.amount',
        'Recurrences.frequency',
        'Gateways.name as gatewayName',
        'Gateways.id as gatewayId',
        'Gateways.endpointUrl as gatewayEndpointUrl',
        'GatewayBuyerCards.id as cardId',
        'GatewayBuyerCards.brand as cardBrand',
        'GatewayBuyerCards.lastDigits as cardLastDigits',
      ])
      .where('GatewayBuyers.buyerId', '=', buyerId)
      .where('Subscriptions.status', '=', 'active')
      .$if(sellerId !== undefined, (b) => b.where('GatewaySellers.externalId', '=', sellerId!))
      .execute()
  }

  async createOrUpdateInvoiceByExternalId(
    subscriptionId: string,
    invoiceId: string,
    status: string,
    provider: GatewayProvider,
    log: FastifyBaseLogger | null,
  ) {
    if (status === 'pending') {
      return
    }

    const subscription = await this.db
      .selectFrom('Subscriptions')
      .innerJoin('GatewayRecurrences', 'GatewayRecurrences.id', 'Subscriptions.gatewayRecurrenceId')
      .innerJoin('Recurrences', 'Recurrences.id', 'GatewayRecurrences.recurrenceId')
      .innerJoin('GatewaySellers', (join) =>
        join
          .onRef('GatewaySellers.sellerId', '=', 'Recurrences.sellerId')
          .onRef('GatewaySellers.gatewayId', '=', 'GatewayRecurrences.gatewayId'),
      )
      .innerJoin('Sellers', 'Sellers.id', 'GatewaySellers.sellerId')
      .innerJoin('Gateways', 'Gateways.id', 'GatewayRecurrences.gatewayId')
      .innerJoin('GatewayBuyers', 'GatewayBuyers.id', 'Subscriptions.gatewayBuyerId')
      .innerJoin('Buyers', 'Buyers.id', 'GatewayBuyers.buyerId')
      .select([
        'Recurrences.amount',
        'Recurrences.duration',
        'Subscriptions.id as subscriptionId',
        'Subscriptions.gatewayBuyerId',
        'Recurrences.sellerId',
        'Recurrences.offerId',
        'GatewaySellers.id as gatewaySellerId',
        'GatewaySellers.externalId as gatewaySellerExternalId',
        'Gateways.id as gatewayId',
        'Gateways.name as gatewayName',
        'Gateways.endpointUrl as gatewayEndpointUrl',
        'Buyers.email as buyerEmail',
        'Buyers.id as buyerId',
        'Sellers.email as sellerEmail',
      ])
      .where('Subscriptions.externalId', '=', subscriptionId)
      .where('GatewaySellers.deletedAt', 'is', null)
      .executeTakeFirstOrThrow()

    const now = new Date()
    const nowMinus6Hours = new Date(now.setHours(now.getHours() - 6))
    const nowPlus6Hours = new Date(now.setHours(now.getHours() + 6))

    let transaction = await this.db
      .updateTable('Transactions')
      .set({
        status,
        updatedAt: new Date(),
      })
      .where('Transactions.subscriptionId', '=', subscription.subscriptionId)
      .where((eb) => eb.between('Transactions.createdAt', nowMinus6Hours, nowPlus6Hours))
      .returning(['Transactions.id', 'Transactions.createdAt'])
      .executeTakeFirst()

    if (!transaction) {
      const { transactions } = await provider.getInvoiceDetails({ invoiceId })

      transaction = await this.db
        .insertInto('Transactions')
        .values({
          externalId: transactions.length > 0 ? transactions[transactions.length - 1]! : invoiceId,
          subscriptionId: subscription.subscriptionId,
          status,
          amount: subscription.amount,
          gatewayBuyerId: subscription.gatewayBuyerId,
          gatewaySellerId: subscription.gatewaySellerId,
          offerId: subscription.offerId,
          type: 'credit',
          orderBumpIds: [],
        })
        .returning(['id', 'Transactions.createdAt'])
        .executeTakeFirstOrThrow()

      const [coproductions, affiliation] = await Promise.all([
        this.productsDb
          .selectFrom('Coproductions')
          .innerJoin('Offers', 'Offers.id', 'Coproductions.offerId')
          .select([
            'Coproductions.ownerId',
            'Coproductions.commission',
            'Coproductions.offerId',
            'Offers.newPrice',
            'Offers.originalPrice',
          ])
          .where('Coproductions.offerId', '=', subscription.offerId)
          .where('Coproductions.status', '=', 'active')
          .execute(),
        this.db
          .selectFrom('AffiliateSplits')
          .innerJoin('GatewaySellers', 'GatewaySellers.id', 'AffiliateSplits.gatewaySellerId')
          .select(['GatewaySellers.sellerId as affiliateId', 'AffiliateSplits.commission'])
          .where('subscriptionId', '=', subscription.subscriptionId)
          .executeTakeFirst(),
      ])

      let splitRulesCoproductionsPayload: Awaited<
        ReturnType<typeof this.getCoproductions>
      >['splitRulesCoproductionsPayload'] = []

      if (coproductions.length) {
        const response = await this.getCoproductions(coproductions)
        splitRulesCoproductionsPayload = response.splitRulesCoproductionsPayload
      }

      let splitRulesAffiliationsPayload: Awaited<
        ReturnType<typeof this.getAffiliation>
      >['splitRulesAffiliationsPayload'] = undefined

      if (affiliation) {
        const response = await this.getAffiliation({
          ...affiliation,
          offerId: subscription.offerId,
          newPrice: coproductions[0]?.newPrice || 0,
          originalPrice: coproductions[0]?.originalPrice || 0,
        })
        splitRulesAffiliationsPayload = response.splitRulesAffiliationsPayload
      }

      await this.split.createTransactionPosterioriSplits(
        {
          id: subscription.gatewayId,
          name: subscription.gatewayName,
          endpointUrl: subscription.gatewayEndpointUrl,
        },
        invoiceId,
        subscription.gatewaySellerExternalId,
        subscription.gatewaySellerId,
        transaction.id,
        splitRulesCoproductionsPayload,
        splitRulesAffiliationsPayload,
      )
    }

    if (status === 'paid') {
      const offer = await this.productsDb
        .selectFrom('Offers')
        .select([
          'Offers.id',
          'Offers.name',
          'Offers.originalPrice',
          'Offers.newPrice',
          'Offers.supportEmail',
          'Offers.ownerId',
        ])
        .where('Offers.id', '=', subscription.offerId)
        .executeTakeFirstOrThrow()

      const subtotal = defaultCurrency(offer.originalPrice)
      const discount = offer.newPrice
        ? defaultCurrency(offer.originalPrice).subtract(offer.newPrice)
        : defaultCurrency(0)

      const total = defaultCurrency(subtotal.intValue - discount.intValue)

      const supportEmail = offer.supportEmail || subscription.sellerEmail

      void this.getDispatcher().dispatch(
        'hermes.send.template.email.v1',
        {
          to: subscription.buyerEmail,
          template: {
            alias: 'cm-purchase-receipt-template',
            model: {
              productName: offer.name,
              transactionId: subscription.subscriptionId,
              purchaseDate: transaction.createdAt.toISOString(),
              accessMonths: subscription.duration,
              subtotal: subtotal.toString(),
              discount: discount.toString(),
              total: total.toString(),
              email: subscription.buyerEmail,
              supportEmail,
            },
          },
        },
        {
          logger: log,
          mode: 'realtime',
        },
      )
    }

    await this.redis.del(`{clickmax-accounts}:user:${subscription.buyerId}`)
  }

  async updateSubscriptionById(
    provider: GatewayProvider,
    buyerId: string,
    subscriptionId: string,
    cardId: string,
    dispatcher: PaymentsEventDispatcher,
    log: FastifyBaseLogger | null,
  ) {
    await this.db.transaction().execute(async (trx) => {
      const { subscriptionExternalId, cardExternalId, offerId, name, email, telephone } = await trx
        .selectFrom('GatewayBuyers')
        .innerJoin('Subscriptions', 'Subscriptions.gatewayBuyerId', 'GatewayBuyers.id')
        .innerJoin('GatewayBuyerCards', 'GatewayBuyerCards.gatewayBuyerId', 'GatewayBuyers.id')
        .innerJoin(
          'GatewayRecurrences',
          'GatewayRecurrences.id',
          'Subscriptions.gatewayRecurrenceId',
        )
        .innerJoin('Recurrences', 'Recurrences.id', 'GatewayRecurrences.recurrenceId')
        .innerJoin('Buyers', 'Buyers.id', 'GatewayBuyers.buyerId')
        .select([
          'Subscriptions.externalId as subscriptionExternalId',
          'GatewayBuyerCards.externalId as cardExternalId',
          'Recurrences.offerId',
          'Buyers.name',
          'Buyers.email',
          'Buyers.telephone',
        ])
        .where('GatewayBuyers.buyerId', '=', buyerId)
        .where('Subscriptions.id', '=', subscriptionId)
        .where('GatewayBuyerCards.id', '=', cardId)
        .executeTakeFirstOrThrow()

      const { ownerId, projectId } = await this.productsDb
        .selectFrom('Offers')
        .innerJoin('Products', 'Products.id', 'Offers.productId')
        .select(['Products.ownerId', 'Products.projectId'])
        .where('Offers.id', '=', offerId)
        .executeTakeFirstOrThrow()

      await trx
        .updateTable('Subscriptions')
        .set({
          gatewayBuyerCardId: cardId,
          updatedAt: new Date(),
        })
        .where('id', '=', subscriptionId)
        .execute()

      await provider.updateRecurrenceSubscription({
        subscriptionId: subscriptionExternalId,
        cardId: cardExternalId,
      })

      const lead = await this.leadService.getOrCreateLead(
        {
          ownerId: ownerId,
          projectId: projectId,
          email,
          fullName: name,
          telephone,
          buyerId: buyerId,
        },
        log,
      )

      void dispatcher.dispatch(
        'checkout.subscription.card.changed.v1',
        {
          buyerId,
          offerId,
          ownerId,
          projectId,
          subscriptionId,
          leadId: lead.id,
        },
        { logger: log, mode: 'realtime' },
      )
    })
  }

  async cancelSubscriptionById(
    provider: GatewayProvider,
    subscriptionId: string,
    reason: string | undefined,
  ) {
    await this.db.transaction().execute(async (trx) => {
      const { externalId } = await trx
        .updateTable('Subscriptions')
        .set({
          reason: reason || null,
          updatedAt: new Date(),
        })
        .where('id', '=', subscriptionId)
        .returning(['externalId'])
        .executeTakeFirstOrThrow()

      await provider.deleteRecurrenceSubscription({
        subscriptionId: externalId,
      })
    })
  }

  async getSubscriptionDetailsById(subscriptionId: string) {
    const subscription = await this.db
      .selectFrom('Subscriptions')
      .innerJoin('GatewayBuyers', 'GatewayBuyers.id', 'Subscriptions.gatewayBuyerId')
      .innerJoin('Buyers', 'GatewayBuyers.buyerId', 'Buyers.id')
      .innerJoin('GatewayRecurrences', 'GatewayRecurrences.id', 'Subscriptions.gatewayRecurrenceId')
      .innerJoin('Recurrences', 'Recurrences.id', 'GatewayRecurrences.recurrenceId')
      .innerJoin('Sellers', 'Recurrences.sellerId', 'Sellers.id')
      .select([
        'Recurrences.amount',
        'Recurrences.offerId',
        'Recurrences.frequency',
        'Recurrences.createdAt as activationDate',
        'Buyers.email as buyerEmail',
        'Buyers.id as buyerId',
        'Sellers.statementDescriptor',
        'Sellers.email as sellerEmail',
        'Subscriptions.createdAt as subscriptionCreatedAt',
      ])
      .where('Subscriptions.id', '=', subscriptionId)
      .where('Sellers.deletedAt', 'is', null)
      .executeTakeFirstOrThrow()

    const offer = await this.productsDb
      .selectFrom('Offers')
      .select([
        'Offers.supportEmail',
        'Offers.name',
        'Offers.id',
        'Offers.ownerId',
        'Offers.checkoutImages',
      ])
      .where('id', '=', subscription.offerId)
      .executeTakeFirstOrThrow()

    return {
      status: 'paid' as const,
      amount: subscription.amount,
      buyerEmail: subscription.buyerEmail,
      sellerName: subscription.statementDescriptor,
      sellerEmail: offer.supportEmail || subscription.sellerEmail,
      createdAt: subscription.subscriptionCreatedAt,
      product: offer.name,
      thumbnailImage: this.s3.projects.getUrl([offer.ownerId, 'offers', offer.id, 'thumbnail']),
      coverImage: offer.checkoutImages.cover.title
        ? this.s3.projects.getUrl([offer.ownerId, 'offers', offer.id, 'checkout', 'cover'])
        : undefined,
      type: 'subscription' as const,
      frequency: subscription.frequency,
      activationDate: subscription.activationDate,
      buyerId: subscription.buyerId,
    }
  }

  async getSubscriptionsReport() {
    const allSellers = await this.db
      .selectFrom('Transactions')
      .innerJoin('GatewaySellers', 'GatewaySellers.id', 'Transactions.gatewaySellerId')
      .innerJoin('Sellers', 'Sellers.id', 'GatewaySellers.sellerId')
      .where('Sellers.deletedAt', 'is', null)
      .select([
        'Sellers.id as userId',
        'Sellers.email',
        'Sellers.firstName',
        'Sellers.lastName',
        ({ fn, ref }) => fn.count(ref('Transactions.id')).as('totalInternalTransactions'),
        ({ fn, ref }) =>
          fn
            .count(ref('Transactions.id'))
            .filterWhere('Transactions.status', '=', 'paid')
            .as('total_paid'),
        ({ fn, ref }) =>
          fn
            .count(ref('Transactions.id'))
            .filterWhere('Transactions.status', '=', 'failed')
            .as('total_failed'),
        ({ fn, ref }) =>
          fn
            .count(ref('Transactions.id'))
            .filterWhere('Transactions.status', '=', 'pending')
            .as('total_pending'),
        ({ fn, ref }) =>
          fn
            .count(ref('Transactions.id'))
            .filterWhere('Transactions.status', '=', 'canceled')
            .as('total_canceled'),
        ({ fn, ref }) =>
          fn
            .count(ref('Transactions.id'))
            .filterWhere('Transactions.status', '=', 'refunded')
            .as('total_refunded'),
        ({ fn, ref }) =>
          fn
            .count(ref('Transactions.id'))
            .filterWhere('Transactions.status', 'not in', [
              'paid',
              'failed',
              'pending',
              'canceled',
              'refunded',
            ])
            .as('total_others'),
      ])
      .groupBy([
        'Transactions.gatewaySellerId',
        'Sellers.id',
        'Sellers.email',
        'Sellers.firstName',
        'Sellers.lastName',
      ])
      .orderBy('totalInternalTransactions', 'desc')
      .execute()

    const results = await Promise.all(
      allSellers.map(async (seller) => {
        const { userId } = seller
        const [funnels, leads, pages, sales, products] = await Promise.all([
          this.funnelsDb
            .selectFrom('Funnels')
            .where('Funnels.ownerId', '=', userId)
            .where('Funnels.deletedAt', 'is', null)
            .select(({ fn }) => fn.count('Funnels.id').as('count'))
            .executeTakeFirstOrThrow(),

          this.crmDb
            .selectFrom('Leads')
            .where('Leads.ownerId', '=', userId)
            .select(({ fn }) => fn.count('Leads.id').as('count'))
            .executeTakeFirstOrThrow(),

          this.apiDb
            .selectFrom('Projects')
            .where('Projects.ownerId', '=', userId)
            .innerJoin('Pages', 'Pages.projectId', 'Projects.id')
            .where('Pages.deletedAt', 'is', null)
            .select(({ fn }) => fn.count('Pages.id').as('count'))
            .executeTakeFirstOrThrow(),

          this.apiDb
            .selectFrom('Sales')
            .innerJoin('Leads', 'Leads.id', 'Sales.leadId')
            .where('Leads.ownerId', '=', userId)
            .select(({ fn }) => fn.count('Sales.id').as('count'))
            .executeTakeFirstOrThrow(),

          this.productsDb
            .selectFrom('Products')
            .where('Products.ownerId', '=', userId)
            .select(({ fn }) => fn.count('Products.id').as('count'))
            .executeTakeFirstOrThrow(),
        ])

        return {
          ...seller,
          totalFunnels: funnels.count,
          totalLeads: leads.count,
          totalMessages: 0,
          totalPages: pages.count,
          totalSales: sales.count,
          totalProducts: products.count,
        }
      }),
    )

    return results
  }

  async recreateTransaction(
    provider: GatewayProvider,
    card: CardSchema | undefined,
    dto: RecreateTransaction,
  ) {
    const transaction = await this.db
      .selectFrom('Transactions')
      .innerJoin('GatewayBuyers', 'GatewayBuyers.id', 'Transactions.gatewayBuyerId')
      .leftJoin('Trackings', 'Trackings.id', 'Transactions.trackingId')
      .select([
        'Transactions.id',
        'Transactions.status',
        'Transactions.offerId',
        'Transactions.amount',
        'Transactions.gatewayBuyerId',
        'Transactions.trackingId',
        'Transactions.subscriptionId',
        'Transactions.type',
        'Transactions.installments',
        'GatewayBuyers.externalId as gatewayBuyerExternalId',
        'GatewayBuyers.buyerId',
        'Trackings.affiliationHash as affiliateHash',
      ])
      .where('Transactions.id', '=', dto.transactionId)
      .where('Transactions.status', '=', 'failed')
      .where('Transactions.type', '=', 'credit')
      .where('Transactions.subscriptionId', 'is not', null)
      .executeTakeFirstOrThrow()

    const currentSubscription = await this.db
      .selectFrom('Subscriptions')
      .innerJoin('GatewayRecurrences', 'GatewayRecurrences.id', 'Subscriptions.gatewayRecurrenceId')
      .innerJoin('Recurrences', 'Recurrences.id', 'GatewayRecurrences.recurrenceId')
      .leftJoin('Trackings', 'Trackings.id', 'Subscriptions.trackingId')
      .innerJoin('GatewayBuyers', 'GatewayBuyers.id', 'Subscriptions.gatewayBuyerId')
      .select([
        'Subscriptions.id',
        'Subscriptions.status',
        'Subscriptions.gatewayBuyerId',
        'Subscriptions.trackingId',
        'Recurrences.offerId',
        'Recurrences.amount',
        'GatewayBuyers.externalId as gatewayBuyerExternalId',
        'GatewayBuyers.buyerId',
        'Trackings.affiliationHash as affiliateHash',
      ])
      .where('Subscriptions.id', '=', transaction.subscriptionId)
      .where('Subscriptions.status', '=', 'active')
      .executeTakeFirstOrThrow()

    const offerId = transaction.offerId
    const affiliateHash = currentSubscription?.trackingId

    const activeCard = !card
      ? await this.db
          .selectFrom('GatewayBuyerCards')
          .select(['id as cardId', 'externalId'])
          .where(
            'gatewayBuyerId',
            '=',
            (transaction?.gatewayBuyerId || currentSubscription?.gatewayBuyerId)!,
          )
          .where('isDefault', '=', true)
          .executeTakeFirstOrThrow()
      : card

    const offer = await this.productsDb
      .selectFrom('Offers')
      .select([
        'Offers.id',
        'Offers.ownerId',
        'Offers.name',
        'Offers.originalPrice',
        'Offers.newPrice',
        'Offers.isRecurrent',
        'Offers.description',
        'Offers.paymentMethods',
      ])
      .where('id', '=', offerId!)
      .executeTakeFirstOrThrow()

    const [coproductions, affiliationPayload] = await Promise.all([
      this.productsDb
        .selectFrom('Coproductions')
        .innerJoin('Offers', 'Offers.id', 'Coproductions.offerId')
        .select([
          'Coproductions.ownerId',
          'Coproductions.commission',
          'Coproductions.offerId',
          'Offers.newPrice',
          'Offers.originalPrice',
        ])
        .where('offerId', '=', offer.id)
        .where('Coproductions.status', '=', 'active')
        .execute(),
      affiliateHash
        ? this.affiliatesDb
            .selectFrom('Affiliations')
            .select([
              'Affiliations.commission',
              'Affiliations.affiliateId',
              'Affiliations.offerId',
              'Affiliations.hash',
            ])
            .where('Affiliations.hash', '=', affiliateHash)
            .where('status', '=', 'active')
            .where('Affiliations.offerId', '=', offer.id)
            .where('isSuspended', '=', false)
            .executeTakeFirst()
        : undefined,
    ])

    const affiliations: {
      commission: Static<typeof AffiliationSchema.properties.commission>
      affiliateId: Static<typeof AffiliationSchema.properties.affiliateId>
      offerId: Static<typeof AffiliationSchema.properties.offerId>
      hash: Static<typeof AffiliationSchema.properties.hash>
      newPrice: Static<typeof OfferSchema.properties.newPrice>
      originalPrice: Static<typeof OfferSchema.properties.originalPrice>
    }[] = []
    if (affiliationPayload) {
      affiliations.push({
        ...affiliationPayload,
        newPrice: offer?.newPrice || 0,
        originalPrice: offer?.originalPrice || 0,
      })
    }

    try {
      const newTransaction = await this.transactionService.createTransaction(
        provider,
        {
          transactionId: transaction.id,
          offerId: offer.id,
          gatewayBuyerId: transaction.gatewayBuyerId,
          buyerExternalId: transaction.gatewayBuyerExternalId,
          amount: transaction.amount,
          sellerId: offer.ownerId,
          gatewayId: provider.id,
          orderBumpIds: [],
          trackingId: currentSubscription.trackingId || undefined,
          type: transaction.type,
          installments: transaction.installments || 1,
          cardId: activeCard.cardId,
          cardExternalId: activeCard.externalId,
        },
        coproductions,
        affiliations,
      )
      return { transaction: newTransaction }
    } catch (error) {
      this.logger.error(error, 'Error recreating subscription')
      throw error
    }
  }

  async getSubscriptionsByOwnerId(ownerId: string, filters: GetSubscriptionsQuerystring) {
    const { limit, offset } = paginateToLimitOffset({
      page: filters.page,
      perPage: filters.perPage,
    })
    const {
      contactName,
      contactEmail,
      contactDocument,
      offerName,
      numberOfPurchases,
      averageTicket,
      lastBuyPeriod,
      lifeTimeValue,
      membershipPeriod,
      valueOfLastPurchase,
      subscriptionStatus,
      subscriptionPlan,
      contactStatus,
      contactTags,

      offerIds: offerIdsFilter,
      subscriptionCreatedPeriod,
      transactionCreatedPeriod,
      transactionPaidPeriod,
      transactionRecurrence,
      transactionStatus,
      transactionType,
      utmCampaign,
      utmContent,
      utmMedium,
      utmSource,
      utmTerm,

      projectIds,
      currency,
      productIds,

      transactionId,
      transactionShortenId,
    } = filters

    type SubqueriesType = {
      buyersWithLastPurchase?: ReturnType<typeof PaymentsQueries.getBuyersWithLastPurchaseInPeriod>
      buyersWithNumberOfPurchases?: ReturnType<
        typeof PaymentsQueries.getBuyersWithNumberOfPurchases
      >
      buyersWithValueOfLastPurchase?: ReturnType<
        typeof PaymentsQueries.getBuyersWithValueOfLastPurchase
      >
      buyersWithAverageTicket?: ReturnType<typeof PaymentsQueries.getBuyersWithAverageTicketValue>
      buyersWithLifetimeValue?: ReturnType<typeof PaymentsQueries.getBuyersWithLifetimeValue>
      transactionsWithPaidPeriod?: ReturnType<typeof PaymentsQueries.getTransactionsPaidInPeriod>
    }

    const createSubqueries = () => {
      const subqueries: SubqueriesType = {}

      if (lastBuyPeriod?.from || lastBuyPeriod?.to) {
        subqueries.buyersWithLastPurchase = PaymentsQueries.getBuyersWithLastPurchaseInPeriod(
          this.db,
          ownerId,
          {
            from: lastBuyPeriod?.from,
            to: lastBuyPeriod?.to,
          },
        )
      }

      if (numberOfPurchases?.min || numberOfPurchases?.max) {
        subqueries.buyersWithNumberOfPurchases = PaymentsQueries.getBuyersWithNumberOfPurchases(
          this.db,
          ownerId,
          numberOfPurchases,
        )
      }

      if (valueOfLastPurchase?.min || valueOfLastPurchase?.max) {
        subqueries.buyersWithValueOfLastPurchase = PaymentsQueries.getBuyersWithValueOfLastPurchase(
          this.db,
          ownerId,
          {
            min: (valueOfLastPurchase?.min ?? 0) * 100,
            max: (valueOfLastPurchase?.max ?? 0) * 100,
          },
        )
      }

      if (averageTicket?.min || averageTicket?.max) {
        subqueries.buyersWithAverageTicket = PaymentsQueries.getBuyersWithAverageTicketValue(
          this.db,
          ownerId,
          {
            min: averageTicket?.min,
            max: averageTicket?.max,
          },
        )
      }

      if (lifeTimeValue?.min || lifeTimeValue?.max) {
        subqueries.buyersWithLifetimeValue = PaymentsQueries.getBuyersWithLifetimeValue(
          this.db,
          ownerId,
          {
            min: lifeTimeValue?.min,
            max: lifeTimeValue?.max,
          },
        )
      }

      if (transactionPaidPeriod?.from || transactionPaidPeriod?.to) {
        subqueries.transactionsWithPaidPeriod = PaymentsQueries.getTransactionsPaidInPeriod(
          this.db,
          ownerId,
          {
            from: transactionPaidPeriod?.from,
            to: transactionPaidPeriod?.to,
          },
        )
      }

      if (subscriptionCreatedPeriod?.from || subscriptionCreatedPeriod?.to) {
        this.db
          .selectFrom('Subscriptions')
          .select(['id'])
          .$if(!!subscriptionCreatedPeriod?.from, (q) =>
            q.where('createdAt', '>=', subscriptionCreatedPeriod?.from!),
          )
          .$if(!!subscriptionCreatedPeriod?.to, (q) =>
            q.where('createdAt', '<=', subscriptionCreatedPeriod?.to!),
          )
      }

      if (transactionCreatedPeriod?.from || transactionCreatedPeriod?.to) {
        this.db
          .selectFrom('Transactions')
          .select(['id'])
          .$if(!!transactionCreatedPeriod?.from, (q) =>
            q.where('Transactions.createdAt', '>=', transactionCreatedPeriod?.from!),
          )
          .$if(!!transactionCreatedPeriod?.to, (q) =>
            q.where('Transactions.createdAt', '<=', transactionCreatedPeriod?.to!),
          )
      }

      return subqueries
    }

    const subqueries = createSubqueries()

    const [offerIdsResult, leadsByStatusResult, leadsWithContactTagsResult] = await Promise.all([
      offerName ||
      offerIdsFilter?.length ||
      productIds?.length ||
      projectIds?.length ||
      currency?.length
        ? this.productsDb
            .selectFrom('Offers')
            .select(['Offers.id'])
            .leftJoin('Products', 'Products.id', 'Offers.productId')
            .where((eb) => {
              const orArray: ExpressionWrapper<ProductsDb, 'Offers', SqlBool>[] = []
              if (offerName) {
                orArray.push(eb('Offers.name', 'ilike', `%${offerName}%`))
              }
              if (offerIdsFilter?.length) {
                orArray.push(eb('Offers.id', 'in', offerIdsFilter))
              }
              if (productIds?.length) {
                orArray.push(eb('Offers.productId', 'in', productIds))
              }
              if (projectIds?.length) {
                orArray.push(eb('Products.projectId', 'in', projectIds))
              }
              if (currency?.length) {
                orArray.push(eb('Offers.currency', 'in', currency))
              }

              return eb.or(orArray)
            })
            .execute()
        : null,

      contactStatus
        ? this.crmDb
            .selectFrom('Leads')
            .select(['id'])
            .where('status', 'in', contactStatus)
            .where('ownerId', '=', ownerId)
            .execute()
        : null,

      contactTags
        ? this.crmDb
            .selectFrom('AppliedTags')
            .innerJoin('Leads', 'AppliedTags.leadId', 'Leads.id')
            .select(['leadId as id'])
            .where('tagId', 'in', contactTags)
            .where('Leads.ownerId', '=', ownerId)
            .execute()
        : null,
    ])

    // Organiza os filtros de forma declarativa
    const queryFilters = {
      // Filtros de texto simples
      contactName: contactName || null,
      contactEmail: contactEmail || null,
      contactDocument: contactDocument || null,

      // Filtros de período
      membershipPeriodFrom: membershipPeriod?.from || null,
      membershipPeriodTo: membershipPeriod?.to || null,

      // Filtros de status e plano
      subscriptionStatus: subscriptionStatus || null,
      subscriptionPlan: subscriptionPlan || null,

      leadsWithStatusIds: leadsByStatusResult?.map((l) => l.id) || null,
      leadsWithTagsIds: leadsWithContactTagsResult?.map((l) => l.id) || null,
    }

    // Cria a query base comum
    const baseQuery = this.db
      .selectFrom('Sellers')
      .innerJoin('Recurrences', 'Recurrences.sellerId', 'Sellers.id')
      .innerJoin('GatewayRecurrences', 'GatewayRecurrences.recurrenceId', 'Recurrences.id')
      .innerJoin('Subscriptions', 'Subscriptions.gatewayRecurrenceId', 'GatewayRecurrences.id')
      .innerJoin('GatewayBuyers', 'Subscriptions.gatewayBuyerId', 'GatewayBuyers.id')
      .innerJoin('Buyers', 'GatewayBuyers.buyerId', 'Buyers.id')
      .innerJoin('Gateways', 'Gateways.id', 'GatewayRecurrences.gatewayId')
      .leftJoin('Trackings', 'Trackings.id', 'Subscriptions.trackingId')
      .leftJoin('Transactions', 'Transactions.subscriptionId', 'Subscriptions.id')
      .where('Sellers.id', '=', ownerId)
      .where('Sellers.deletedAt', 'is', null)
      .$if(!!queryFilters.contactName, (q) =>
        q.where('Buyers.name', 'ilike', `%${queryFilters.contactName}%`),
      )
      .$if(!!queryFilters.contactEmail, (q) =>
        q.where('Buyers.email', 'ilike', `%${queryFilters.contactEmail}%`),
      )
      .$if(!!queryFilters.contactDocument, (q) =>
        q.where('Buyers.document', 'ilike', `%${queryFilters.contactDocument}%`),
      )
      .$if(!!queryFilters.membershipPeriodFrom, (q) =>
        q.where('Recurrences.createdAt', '>=', queryFilters.membershipPeriodFrom!),
      )
      .$if(!!transactionId, (b) => b.where('Transactions.id', '=', transactionId!))
      .$if(!!transactionShortenId, (b) =>
        b.where('Transactions.id', '=', fromShortenToUUID(transactionShortenId!)),
      )

      .$if(!!queryFilters.membershipPeriodTo, (q) =>
        q.where('Recurrences.createdAt', '<=', queryFilters.membershipPeriodTo!),
      )
      .$if(!!queryFilters.subscriptionStatus, (q) =>
        q.where('Subscriptions.status', 'in', queryFilters.subscriptionStatus!),
      )
      .$if(!!queryFilters.subscriptionPlan?.length, (q) =>
        q.where(
          'Recurrences.interval',
          'in',
          queryFilters.subscriptionPlan!.map((plan) => Number(plan)),
        ),
      )

      .$if(!!offerIdsResult?.length, (q) =>
        q.where('Recurrences.offerId', 'in', offerIdsResult?.map((o) => o.id)!),
      )

      .$if(!!utmSource || !!utmMedium || !!utmCampaign || !!utmContent || !!utmTerm, (q) =>
        q
          .$if(!!utmSource?.length, (q) => q.where('Trackings.utmSource', 'in', utmSource!))
          .$if(!!utmMedium?.length, (q) => q.where('Trackings.utmMedium', 'in', utmMedium!))
          .$if(!!utmCampaign?.length, (q) => q.where('Trackings.utmCampaign', 'in', utmCampaign!))
          .$if(!!utmContent?.length, (q) => q.where('Trackings.utmContent', 'in', utmContent!))
          .$if(!!utmTerm?.length, (q) => q.where('Trackings.utmTerm', 'in', utmTerm!)),
      )
      .$if(!!transactionStatus, (q) => q.where('Transactions.status', '=', transactionStatus!))
      .$if(!!transactionType, (q) => q.where('Transactions.type', '=', transactionType!))

      .$if(!!transactionRecurrence, (q) =>
        q
          .leftJoin('Subscriptions', 'Subscriptions.id', 'Transactions.subscriptionId')
          .leftJoin(
            'GatewayRecurrences',
            'GatewayRecurrences.id',
            'Subscriptions.gatewayRecurrenceId',
          )
          .leftJoin('Recurrences', 'Recurrences.id', 'GatewayRecurrences.recurrenceId')
          .$if(transactionRecurrence === 'OneTime', (q) =>
            q.where('Recurrences.id', 'is', null).where('GatewayRecurrences.id', 'is', null),
          )
          .$if(transactionRecurrence === 'Recurrent', (q) =>
            q.where('Recurrences.id', 'is not', null),
          ),
      )
      .$if(!!subqueries.buyersWithLastPurchase, (q) =>
        q.innerJoin(
          subqueries.buyersWithLastPurchase!.as('BuyersWithLastPurchase'),
          'BuyersWithLastPurchase.buyerId',
          'Buyers.id',
        ),
      )
      .$if(!!subqueries.buyersWithNumberOfPurchases, (q) =>
        q.innerJoin(
          subqueries.buyersWithNumberOfPurchases!.as('BuyersWithNumberOfPurchases'),
          'BuyersWithNumberOfPurchases.buyerId',
          'Buyers.id',
        ),
      )
      .$if(!!subqueries.buyersWithValueOfLastPurchase, (q) =>
        q.innerJoin(
          subqueries.buyersWithValueOfLastPurchase!.as('BuyersWithValueOfLastPurchase'),
          'BuyersWithValueOfLastPurchase.buyerId',
          'Buyers.id',
        ),
      )
      .$if(!!subqueries.buyersWithAverageTicket, (q) =>
        q.innerJoin(
          subqueries.buyersWithAverageTicket!.as('BuyersWithAverageTicket'),
          'BuyersWithAverageTicket.buyerId',
          'Buyers.id',
        ),
      )
      .$if(!!subqueries.buyersWithLifetimeValue, (q) =>
        q.innerJoin(
          subqueries.buyersWithLifetimeValue!.as('BuyersWithLifetimeValue'),
          'BuyersWithLifetimeValue.buyerId',
          'Buyers.id',
        ),
      )
      .$if(!!subqueries.transactionsWithPaidPeriod, (q) =>
        q.innerJoin(
          subqueries.transactionsWithPaidPeriod!.as('TransactionsWithPaidPeriod'),
          'TransactionsWithPaidPeriod.transactionId',
          'Transactions.id',
        ),
      )
      .$if(!!queryFilters.leadsWithStatusIds, (q) =>
        q.where('Buyers.leadId', 'in', queryFilters.leadsWithStatusIds),
      )
      .$if(!!queryFilters.leadsWithTagsIds, (q) =>
        q.where('Buyers.leadId', 'in', queryFilters.leadsWithTagsIds),
      )

    const [allSubscriptions, subscriptionsData] = await Promise.all([
      baseQuery
        .select([
          'Subscriptions.id',
          'Subscriptions.status',
          'Recurrences.amount as price',
          'Recurrences.duration',
          'Recurrences.gracePeriod',
          'Recurrences.createdAt as activationDate',
        ])
        .execute(),

      baseQuery
        .select(({ eb, fn }) => [
          fn.countAll().over().$castTo<number>().as('total'),
          'Subscriptions.id',
          'Subscriptions.status',
          'Recurrences.frequency',
          'Recurrences.createdAt as activationDate',
          'Recurrences.offerId',
          'Recurrences.amount as price',
          'Buyers.name',
          'Buyers.email',
          'Buyers.document',
          'Buyers.address',
          'Buyers.telephone',
          'Trackings.utmCampaign',
          'Trackings.utmContent',
          'Trackings.utmMedium',
          'Trackings.utmSource',
          'Trackings.utmTerm',
          'Gateways.name as gateway',
          eb
            .selectFrom('Transactions')
            .select('Transactions.createdAt')
            .whereRef('Transactions.subscriptionId', '=', 'Subscriptions.id')
            .orderBy('Transactions.createdAt', 'desc')
            .limit(1)
            .as('lastPurchase'),
        ])
        .limit(limit)
        .offset(offset)
        .orderBy('Recurrences.createdAt', 'desc')
        .execute(),
    ])

    if (!subscriptionsData.length) {
      return {
        totalValueSubscriptions: 0,
        totalSubscriptions: 0,
        totalValueDueSubscriptions: 0,
        totalDueSubscriptions: 0,
        totalValueCancelledSubscriptions: 0,
        totalCancelledSubscriptions: 0,
        ...paginate([], 0, 0),
      }
    }

    const [affiliationSplits, coproductionSplits] = await Promise.all([
      this.db
        .selectFrom('AffiliateSplits')
        .innerJoin('GatewaySellers', 'GatewaySellers.id', 'AffiliateSplits.gatewaySellerId')
        .innerJoin('Sellers', 'GatewaySellers.sellerId', 'Sellers.id')
        .select(['AffiliateSplits.subscriptionId', 'AffiliateSplits.amount'])
        .where(
          'AffiliateSplits.subscriptionId',
          'in',
          subscriptionsData.map(({ id }) => id),
        )
        .where('Sellers.deletedAt', 'is', null)
        .where('GatewaySellers.deletedAt', 'is', null)
        .execute(),
      this.db
        .selectFrom('CoproductionSplits')
        .innerJoin('GatewaySellers', 'GatewaySellers.id', 'CoproductionSplits.gatewaySellerId')
        .innerJoin('Sellers', 'GatewaySellers.sellerId', 'Sellers.id')
        .select(['CoproductionSplits.subscriptionId', 'CoproductionSplits.amount'])
        .where(
          'CoproductionSplits.subscriptionId',
          'in',
          subscriptionsData.map(({ id }) => id),
        )
        .where('Sellers.deletedAt', 'is', null)
        .where('GatewaySellers.deletedAt', 'is', null)
        .execute(),
    ])

    const totalSubscriptions = subscriptionsData[0]?.total || 0

    const stats = allSubscriptions.reduce(
      (acc, subscription) => {
        const { status, price, duration, gracePeriod, activationDate } = subscription

        if (status === 'active' || status === 'in_trial') {
          acc.totalValueSubscriptions += price / 100

          const now = new Date()

          const endDate = new Date(activationDate)
          endDate.setMonth(endDate.getMonth() + duration)

          const graceEndDate = new Date(endDate)
          graceEndDate.setDate(graceEndDate.getDate() + gracePeriod)

          if (now > graceEndDate) {
            acc.totalValueDueSubscriptions += price / 100
            acc.totalDueSubscriptions += 1
          }
        }

        if (status === 'canceled') {
          acc.totalValueCancelledSubscriptions += price / 100
          acc.totalCancelledSubscriptions += 1
        }

        return acc
      },
      {
        totalValueSubscriptions: 0,
        totalValueDueSubscriptions: 0,
        totalDueSubscriptions: 0,
        totalValueCancelledSubscriptions: 0,
        totalCancelledSubscriptions: 0,
      },
    )

    const subscriptionIds = subscriptionsData.map((subscription) => subscription.id)
    const offerIds = [
      ...new Set(subscriptionsData.map((subscription) => subscription.offerId).filter(Boolean)),
    ]

    const offerNames =
      offerIds.length > 0
        ? await this.productsDb
            .selectFrom('Offers')
            .where('id', 'in', offerIds)
            .select(['id', 'name'])
            .execute()
        : []

    const transactionStats =
      subscriptionIds.length > 0
        ? await this.db
            .selectFrom('Transactions')
            .where('subscriptionId', 'in', subscriptionIds)
            .where('status', '=', 'paid')
            .groupBy('subscriptionId')
            .select((eb) => [
              'subscriptionId',
              eb.fn.countAll().$castTo<number>().as('purchaseCount'),
              eb.fn.max('createdAt').as('lastPurchase'),
            ])
            .execute()
        : []

    const subscriptions = subscriptionsData.map((subscription) => {
      const { id, status, frequency, activationDate, offerId, price, lastPurchase } = subscription

      const offer = offerNames.find((offer) => offer.id === offerId)
      const transactionData = transactionStats.find((t) => t.subscriptionId === id)
      const purchaseCount = transactionData ? transactionData.purchaseCount : 0

      const telephone =
        typeof subscription?.telephone === 'object'
          ? `${subscription.telephone.countryCode} ${subscription.telephone.areaCode} ${subscription.telephone.number}`?.trim()
          : null

      const affiliation = affiliationSplits.find(
        ({ subscriptionId }) => subscriptionId === subscription.id,
      )
      const coproductions = coproductionSplits.filter(
        ({ subscriptionId }) => subscriptionId === subscription.id,
      )

      const clickmaxFee = this.calculateClickmaxFee(price)

      const totalCoproduction = coproductions.reduce((acc, { amount }) => acc + amount, 0)
      const totalFee = clickmaxFee + totalCoproduction + (affiliation?.amount || 0)

      const commission = price - totalFee

      return {
        id,
        status,
        subscriber: {
          name: subscription.name,
          email: subscription.email,
          document: subscription.document,
          address: subscription.address,
          telephone,
        },
        code: shortenId(id),
        plan: offer?.name || '',
        activationDate,
        frequency,
        price: Number(price),
        commission,
        purchaseCount,
        lastPurchase,
        utms: {
          utmCampaign: subscription.utmCampaign ?? undefined,
          utmContent: subscription.utmContent ?? undefined,
          utmMedium: subscription.utmMedium ?? undefined,
          utmSource: subscription.utmSource ?? undefined,
          utmTerm: subscription.utmTerm ?? undefined,
        },
        gateway: subscription.gateway,
        createdAt: subscription.activationDate,
        // Definido como 'credit' para evitar a necessidade de consultar a tabela de transações e não ter inconsistências,
        // já que atualmente todas as assinaturas utilizam esse método de pagamento.
        paymentMethod: 'credit',
      }
    })

    return {
      ...{ totalSubscriptions, ...stats },
      ...paginate(subscriptions, totalSubscriptions, filters.perPage),
    }
  }

  async getSubscriptionSuggestions(ownerId: string, { field, searchText }: SuggestionQuerySchema) {
    if (field === 'offerName') {
      return await this.productsDb
        .selectFrom('Offers')
        .select('name as offerName')
        .where('ownerId', '=', ownerId)
        .where('name', 'ilike', `%${searchText}%`)
        .where('isRecurrent', '=', true)
        .execute()
    }

    return await this.db
      .selectFrom('Sellers')
      .innerJoin('Recurrences', 'Recurrences.sellerId', 'Sellers.id')
      .innerJoin('GatewayRecurrences', 'GatewayRecurrences.recurrenceId', 'Recurrences.id')
      .innerJoin('Subscriptions', 'Subscriptions.gatewayRecurrenceId', 'GatewayRecurrences.id')
      .innerJoin('GatewayBuyers', 'Subscriptions.gatewayBuyerId', 'GatewayBuyers.id')
      .innerJoin('Buyers', 'GatewayBuyers.buyerId', 'Buyers.id')
      .where('Sellers.id', '=', ownerId)
      .where('Sellers.deletedAt', 'is', null)
      .where(field, 'ilike', `%${searchText}%`)
      .select([
        'Subscriptions.id as subscriptionId',
        'Buyers.name',
        'Buyers.email',
        'Buyers.document',
      ])
      .orderBy('Recurrences.createdAt', 'desc')
      .execute()
  }

  async *generateSubscriptionsCsv(ownerId: string, filters: SubscriptionsExportCsv) {
    yield [
      'codigo',
      'oferta',
      'nomeDoComprador',
      'emailDoComprador',
      'telefoneDoComprador',
      'documentoDoComprador',
      'cidade',
      'estado',
      'pais',
      'endereco',
      'data',
      'valorDeVenda',
      'comissao',
      'metodoDePagamento',
      'status',
      'utmSource',
      'utmMedium',
      'utmCampaign',
      'utmContent',
      'utmTerm',
      'gateway',
    ].join(',')

    yield '\n'

    const state = {
      hasNextPage: true,
      page: 1,
      perPage: 100,
    }

    while (state.hasNextPage) {
      const sales = await this.getSubscriptionsByOwnerId(ownerId, {
        ...filters,
        page: state.page,
        perPage: state.perPage,
      })

      if (sales.data.length === 0) {
        state.hasNextPage = false
        break
      }

      for (const sale of sales.data) {
        const address = [
          sale.subscriber.address?.street,
          sale.subscriber.address?.number,
          sale.subscriber.address?.neighborhood,
          sale.subscriber.address?.zipCode,
          sale.subscriber.address?.complement,
          sale.subscriber.address?.referencePoint,
        ]
          .filter((hasValue) => !!hasValue)
          .join(' ')

        const row = [
          csvCell(sale.id),
          csvCell(sale.plan),
          csvCell(sale.subscriber.name),
          csvCell(sale.subscriber.email),
          csvCell(sale.subscriber.telephone),
          csvCell(sale.subscriber.document),
          csvCell(sale.subscriber.address?.city),
          csvCell(sale.subscriber.address?.state),
          csvCell(sale.subscriber.address?.country),
          csvCell(address),
          csvCell(sale.createdAt.toISOString()),
          csvCell(sale.price),
          csvCell(sale.commission),
          csvCell(sale.paymentMethod),
          csvCell(sale.status),
          csvCell(sale.utms?.utmSource),
          csvCell(sale.utms?.utmMedium),
          csvCell(sale.utms?.utmCampaign),
          csvCell(sale.utms?.utmContent),
          csvCell(sale.utms?.utmTerm),
          csvCell(sale.gateway),
        ]

        yield `${row.join(',')}\n`
      }

      if (sales.data.length < state.perPage) {
        state.hasNextPage = false
      }

      state.page++
    }
  }

  async cancelAllSubscription(buyerId: string, logger: FastifyBaseLogger | null) {
    const subscriptions = await this.getSubscriptionsByBuyerId(
      buyerId,
      Env.CLICKMAX_IOPAY_SELLER_ID,
    )

    for await (const subscription of subscriptions) {
      try {
        const { name } = await this.getSubscriptionById(subscription.id)

        const gateway = await this.db
          .selectFrom('Gateways')
          .selectAll()
          .where('name', '=', name)
          .where('isActive', '=', true)
          .executeTakeFirstOrThrow()

        const provider = await getGatewayProvider(gateway)
        await this.cancelSubscriptionById(provider, subscription.id, subscription.reason!)
      } catch (error) {
        logger?.error(error, 'Error requesting subscription cancellation')
      }
    }

    const allSubscriptionsByBuyer = await this.getSubscriptionsByBuyerId(buyerId)

    for await (const subscription of allSubscriptionsByBuyer) {
      if (subscription.gatewayName === 'stripe') {
        try {
          await this.stripe.subscriptions.cancel(subscription.subscriptionExternalId)

          await this.updateSubscriptionStatusByExternalId(
            subscription.subscriptionExternalId,
            'canceled',
            logger,
          )
        } catch (error) {
          logger?.error(error, 'Error canceling stripe subscription')
        }
      }
    }

    return true
  }
}
