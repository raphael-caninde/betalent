import { randomUUID } from 'node:crypto'
import type { ClickmaxDb, ClickmaxKyselyDb } from '@clickmax/models/clickmax'
import type { TransactionType } from '@clickmax/models/payments'
import type { AddressSchema } from '@clickmax/payments-events'
import { httpErrors } from '@fastify/sensible'
import type { FastifyBaseLogger, FastifyInstance } from 'fastify'
import type { Redis } from 'ioredis'
import type { Transaction } from 'kysely'
import type { PaymentsEventDispatcher } from '../events/dispatcher.js'
import type { LeadService } from '../leads/services.js'
import type { SubscriptionService } from '../subscription/services.js'
import type { TransactionStatus } from '../transactions/models.js'
import type { UsersService } from '../users/services.js'
import { Env } from '../util/environment.js'
import type { ExternalCodeKeys, InternalCheckout, InternalCheckoutOfferType } from './models.js'

type SubscriptionType = {
  id: string
  status: string
  externalId: string
  trackingId: string | null
  createdAt: Date
}

export class CheckoutInternalService {
  private getDispatcher: () => PaymentsEventDispatcher

  constructor(
    private db: ClickmaxKyselyDb,
    private queues: FastifyInstance['queues'],
    private redis: Redis,
    private leadService: LeadService,
    private subscriptionService: SubscriptionService,
    getDispatcher: () => PaymentsEventDispatcher,
    private usersService: UsersService,
  ) {
    this.getDispatcher = getDispatcher
  }

  async processInternalCheckout(dto: InternalCheckout, logger: FastifyBaseLogger | null) {
    // Offer for igual a '0', significa que é só para liberar acesso legacy ao user
    if (dto.offer === '0') {
      const result = await this.addLegacyAccessToUser({
        ownerId: dto.ownerId,
        name: dto.buyer.name,
        email: dto.buyer.email,
        logger,
      })
      return result
    }

    const platform = dto.platform

    const methods: { [key: string]: TransactionType } = {
      // ticto
      credit_card: 'credit',
      bank_slip: 'boleto',
      pix: 'pix',
      // hotmart
      PIX: 'pix',
      CREDIT_CARD: 'credit',
      // PAYPAL: 'credit',
    }

    const method = methods[dto.method]

    if (!method) {
      logger?.info({ method: dto.method }, 'Invalid payment method for internal checkout')
      return false
    }

    const codeKey = (() => {
      const keyMap: { [key: string]: ExternalCodeKeys } = {
        ticto: 'ticto_code',
        hotmart: 'hotmart_code',
        stripe: 'stripe_code',
        tmb: 'tmb_code',
      }
      const mappedKey = keyMap[platform]
      if (mappedKey !== undefined) {
        return mappedKey
      }
      logger?.error({ platform }, 'Invalid code key')
      throw httpErrors.badRequest('Invalid code key')
    })()

    const status = (() => {
      const statusMap: { [key: string]: TransactionStatus | 'active' } = {
        // ticto
        authorized: 'paid',
        claimed: 'paid',
        uncanceled: 'paid',
        bank_slip_created: 'pending',
        pix_created: 'pending',
        bank_slip_delayed: 'pending',
        pix_expired: 'failed',
        refused: 'failed',
        chargeback: 'refunded',
        refunded: 'refunded',
        trial_started: 'active',
        subscription_canceled: 'canceled',
        // unused ticto statuses
        // trial_ended: 'canceled',
        // card_exchanged: 'canceled',
        // subscription_delayed: 'canceled',
        // hotmart
        SUBSCRIPTION_CANCELLATION: 'canceled',
        CANCELED: 'canceled',
        APPROVED: 'paid',
        // stripe
        close: 'failed',
        paid: 'paid',
        // tmb
        Cancelado: 'canceled',
        Efetivado: 'paid',
      }
      const mappedStatus = statusMap[dto.status]
      if (mappedStatus !== undefined) {
        return mappedStatus
      }
      return null
    })()

    if (status === null) {
      logger?.info({ status: dto.status }, 'Invalid status for internal checkout')
      return false
    }

    const offers = await this.db
      .selectFrom('products.Offers')
      .innerJoin('products.Products', 'products.Products.id', 'products.Offers.productId')
      .select([
        'products.Offers.id',
        'products.Offers.additionalInfo',
        'products.Offers.paymentMethods',
        'products.Offers.newPrice',
        'products.Offers.originalPrice',
        'products.Offers.ownerId',
        'products.Offers.name',
        'products.Offers.hash',
        'products.Products.projectId',
        'products.Products.id as productId',
      ])
      .where('products.Offers.ownerId', '=', dto.ownerId)
      .execute()

    const offer: InternalCheckoutOfferType | undefined = offers.find(
      (o: {
        id: string
        additionalInfo: { plan?: { items?: { [key: string]: string } } }
        productId: string
      }) => o?.additionalInfo?.plan?.items?.[codeKey] === dto.offer,
    )

    if (!offer) {
      throw httpErrors.notFound(`Offer not found w/ code ${dto.offer}`)
    }

    let createUser = false

    const email = dto.buyer.email.toLowerCase().trim()

    let buyer = await this.db
      .selectFrom('payments.Buyers')
      .select(['id', 'leadId'])
      .where('email', '=', email)
      .executeTakeFirst()

    await this.db.transaction().execute(async (trx) => {
      const lead = await this.leadService.getOrCreateLead(
        {
          ownerId: offer.ownerId,
          projectId: offer.projectId,
          email: email,
          fullName: dto.buyer.name,
          telephone: dto.buyer?.telephone,
          address: dto.buyer?.address ? dto.buyer?.address : undefined,
          document: dto.buyer?.document,
        },
        logger,
      )
      if (!buyer) {
        const userExists = await this.db
          .selectFrom('api.Users')
          .select(['id'])
          .where('email', '=', email)
          .executeTakeFirst()

        createUser = !userExists
        buyer = await trx
          .insertInto('payments.Buyers')
          .values([
            {
              ...(userExists?.id && { id: userExists?.id }),
              email: email,
              name: dto.buyer.name,
              document: dto.buyer.document || '99999999999',
              telephone: {
                number: dto.buyer.telephone?.number || '',
                countryCode: dto.buyer.telephone?.countryCode || '',
                areaCode: dto.buyer.telephone?.areaCode || '',
              },
              address: {
                city: dto.buyer.address?.city || '',
                state: dto.buyer.address?.state || '',
                street: dto.buyer.address?.street || '',
                country: dto.buyer.address?.country || '',
                zipCode: dto.buyer.address?.zipCode || '',
                complement: dto.buyer.address?.complement || '',
                neighborhood: dto.buyer.address?.neighborhood || '',
                number: dto.buyer.address?.number || '',
                referencePoint: '',
              },
              leadId: lead.id,
            },
          ])
          .returning(['id', 'leadId'])
          .executeTakeFirstOrThrow()
      }

      const gateways = await trx
        .selectFrom('payments.Gateways')
        .select(['id', 'name', 'externalId'])
        .where('name', '=', platform)
        // .$if(!!dto.platformExternalId, (eb) => eb.where('externalId', '=', dto.platformExternalId!))
        .execute()

      const gateway = gateways.find((g) => g.externalId === dto.platformExternalId || 'default')

      if (!gateway) {
        throw httpErrors.notFound(
          `Gateway not found for platform ${platform} and externalId ${dto.platformExternalId}`,
        )
      }

      const gatewayBuyers = await trx
        .selectFrom('payments.GatewayBuyers')
        .select(['id', 'externalId', 'gatewayId'])
        .where('buyerId', '=', buyer.id)
        .where(
          'gatewayId',
          'in',
          gateways.map((g) => g.id),
        )
        .execute()

      const gatewayBuyer = await this.getOrCreateGatewayBuyer({
        trx,
        gatewayBuyers,
        buyerCode: dto.buyer.code,
        platform,
        gatewayId: gateway.id,
        buyerId: buyer.id,
      })

      const subscription = await this.getOrCreateSubscription({
        trx,
        subscriptionId: dto.subscription,
        status,
        gatewayBuyer,
        platform,
        offer,
        gatewayId: gateway.id,
        trial: dto.trial,
        interval: dto.subscriptionInterval,
        acessFor: dto.accessFor,
        canceledAt: dto.canceledAt,
        createdAt: dto.createdAt,
      })

      // is a subscription in trial period
      if (status === 'active') {
        await this.giveAccess({
          ownerId: offer.ownerId,
          createUser,
          buyer: { ...dto.buyer, id: buyer.id, email },
          offer,
          method,
          leadId: lead.id,
          gatewayName: gateway.name,
          subscription,
          logger,
        })
        await this.redis.del(`{clickmax-accounts}:user:${buyer!.id}`)
        return true
      }

      const gatewaySeller = await trx
        .selectFrom('payments.GatewaySellers')
        .innerJoin('payments.Sellers', 'payments.GatewaySellers.sellerId', 'payments.Sellers.id')
        .select('payments.GatewaySellers.id')
        .where('payments.Sellers.id', '=', dto.ownerId)
        .where('payments.Sellers.deletedAt', 'is', null)
        .where('payments.GatewaySellers.deletedAt', 'is', null)
        .executeTakeFirstOrThrow()

      const transactions = await trx
        .selectFrom('payments.Transactions')
        .select(['id', 'status', 'externalId', 'subscriptionId', 'trackingId', 'createdAt'])
        .where('gatewayBuyerId', '=', gatewayBuyer.id)
        .where('offerId', '=', offer.id)
        // .where('externalId', '=', dto.transaction)
        .orderBy('createdAt', 'desc')
        .execute()

      let exactTransaction = transactions.find((t) => t.externalId === dto.transaction)

      for (const transaction of transactions) {
        // If the input has a subscription and the transaction has no subscription or the transaction belongs to the same subscription, update it
        if (
          subscription &&
          (transaction.subscriptionId === null || transaction.subscriptionId === subscription.id)
        ) {
          const foundTransaction = transaction.id === exactTransaction?.id
          const t = await trx
            .updateTable('payments.Transactions')
            .set({
              subscriptionId: subscription.id,
            })
            .$if(foundTransaction, (eb) =>
              eb.set({
                status,
              }),
            )
            .where('id', '=', transaction.id)
            .returning(['id', 'status', 'externalId', 'subscriptionId', 'trackingId', 'createdAt'])
            .executeTakeFirstOrThrow()

          // If the transaction is found and the status have been changed, insert a new history record
          if (foundTransaction && status !== transaction.status) {
            exactTransaction = t
            await trx
              .insertInto('payments.TransactionHistories')
              .values({
                transactionId: transaction.id,
                status,
              })
              .execute()
          }
        }

        // If the input has no subscription and the transaction has no subscription
        if (!subscription && transaction.subscriptionId === null) {
          // If the transaction is the exact one, update it
          if (exactTransaction?.id === transaction.id) {
            await trx
              .updateTable('payments.Transactions')
              .set({
                status,
                type: method,
                installments: method === 'credit' ? dto.installments || 1 : null,
                ...(dto.createdAt && { createdAt: dto.createdAt }),
              })
              .where('id', '=', transaction.id)
              .execute()

            if (status === transaction.status) {
              continue
            }

            await trx
              .insertInto('payments.TransactionHistories')
              .values({
                transactionId: transaction.id,
                status,
              })
              .execute()
          }
        }

        // update the transaction status if the only transaction have no externalId
        // and no transaction found with current transaction externalId
        if (transactions.length === 1 && transaction.externalId === platform && !exactTransaction) {
          exactTransaction = await trx
            .updateTable('payments.Transactions')
            .set({
              status,
              externalId: dto.transaction,
              subscriptionId: subscription?.id || null,
              type: method,
              installments: method === 'credit' ? dto.installments || 1 : null,
              ...(dto.createdAt && { createdAt: dto.createdAt }),
            })
            .where('id', '=', transaction.id)
            .returning(['id', 'status', 'externalId', 'subscriptionId', 'trackingId', 'createdAt'])
            .executeTakeFirstOrThrow()

          if (status === transaction.status) {
            continue
          }

          await trx
            .insertInto('payments.TransactionHistories')
            .values({
              transactionId: transaction.id,
              payload: {
                name: platform,
              },
              status,
            })
            .execute()
        }
      }

      if (!exactTransaction) {
        exactTransaction = await trx
          .insertInto('payments.Transactions')
          .values([
            {
              externalId: dto.transaction,
              amount: dto.value,
              status,
              gatewayBuyerId: gatewayBuyer.id,
              gatewaySellerId: gatewaySeller.id,
              type: method,
              offerId: offer.id,
              orderBumpIds: [],
              subscriptionId: subscription?.id,
              createdAt: dto.createdAt || new Date().toISOString(),
            },
          ])
          .returning(['id', 'status', 'externalId', 'subscriptionId', 'trackingId', 'createdAt'])
          .executeTakeFirstOrThrow()

        await trx
          .insertInto('payments.TransactionHistories')
          .values({
            transactionId: exactTransaction.id,
            status,
          })
          .execute()
      }

      if (status === 'paid') {
        await this.giveAccess({
          ownerId: offer.ownerId,
          createUser,
          buyer: { ...dto.buyer, id: buyer.id, email },
          offer,
          method,
          leadId: lead.id,
          gatewayName: gateway.name,
          transaction: exactTransaction,
          logger,
        })
      }
      await this.redis.del(`{clickmax-accounts}:user:${buyer!.id}`)
      return true
    })
    return true
  }

  async getOrCreateGatewayBuyer({
    trx,
    gatewayBuyers,
    buyerCode,
    platform,
    gatewayId,
    buyerId,
  }: {
    trx: ClickmaxKyselyDb | Transaction<ClickmaxDb>
    gatewayBuyers: Array<{ id: string; externalId: string; gatewayId: string }>
    buyerCode?: string
    platform: string
    gatewayId: string
    buyerId: string
  }): Promise<{ id: string; externalId: string }> {
    // If no gateway buyers, create a new one
    if (!gatewayBuyers.length) {
      const gatewayBuyer = await trx
        .insertInto('payments.GatewayBuyers')
        .values([
          {
            externalId: buyerCode || platform,
            buyerId,
            gatewayId,
          },
        ])
        .returning(['id', 'externalId'])
        .executeTakeFirstOrThrow()
      return gatewayBuyer
    }

    const gatewayBuyerByAccount = gatewayBuyers.find((gb) => gb.gatewayId === gatewayId)

    if (gatewayBuyerByAccount) {
      // If the gateway buyer already exists for the account but has a default externalId, update it
      if (gatewayBuyerByAccount.externalId === platform && buyerCode) {
        const gatewayBuyer = await trx
          .updateTable('payments.GatewayBuyers')
          .set('externalId', buyerCode)
          .where('id', '=', gatewayBuyerByAccount.id)
          .returning(['id', 'externalId'])
          .executeTakeFirstOrThrow()

        return gatewayBuyer
      }

      // If the gateway buyer exists but has a different externalId, create a new one if buyerCode is provided
      if (gatewayBuyerByAccount.externalId !== buyerCode && buyerCode) {
        const gatewayBuyer = await trx
          .insertInto('payments.GatewayBuyers')
          .values([
            {
              externalId: buyerCode,
              buyerId,
              gatewayId,
            },
          ])
          .returning(['id', 'externalId'])
          .executeTakeFirstOrThrow()

        return gatewayBuyer
      }

      // If the gateway buyer exists and has the same externalId or buyerCode is not provided, return it
      return gatewayBuyerByAccount
    }
    const gatewayBuyerAnotherAccount = gatewayBuyers.find((gb) => gb.externalId === platform)

    // If the gateway buyer exists in another account with the default externalId, update it and change account
    if (gatewayBuyerAnotherAccount?.externalId === platform) {
      const gatewayBuyer = await trx
        .updateTable('payments.GatewayBuyers')
        .set('externalId', buyerCode || platform)
        .set('gatewayId', gatewayId)
        .where('id', '=', gatewayBuyerAnotherAccount.id)
        .returning(['id', 'externalId'])
        .executeTakeFirstOrThrow()

      return gatewayBuyer
    }

    // If the gateway buyer does not exist for the account, create a new one
    const gatewayBuyer = await trx
      .insertInto('payments.GatewayBuyers')
      .values([
        {
          externalId: buyerCode || platform,
          buyerId,
          gatewayId,
        },
      ])
      .returning(['id', 'externalId'])
      .executeTakeFirstOrThrow()

    return gatewayBuyer
  }

  async getOrCreateSubscription({
    trx,
    subscriptionId,
    status,
    gatewayBuyer,
    platform,
    offer,
    gatewayId,
    trial,
    interval,
    acessFor,
    canceledAt,
    createdAt,
  }: {
    trx: ClickmaxKyselyDb | Transaction<ClickmaxDb>
    subscriptionId?: string
    status: TransactionStatus | 'active'
    gatewayBuyer: { id: string; externalId: string }
    platform: string
    offer: InternalCheckoutOfferType
    gatewayId: string
    trial?: number // In days
    interval?: number // In months
    acessFor?: number // In days
    canceledAt?: string
    createdAt?: string
  }): Promise<SubscriptionType | undefined> {
    // If no subscriptionId is provided, return undefined
    if (!subscriptionId) {
      return undefined
    }
    const isCanceled = status === 'canceled' || canceledAt != null

    const subscriptions = await trx
      .selectFrom('payments.Subscriptions')
      .innerJoin(
        'payments.GatewayRecurrences',
        'payments.Subscriptions.gatewayRecurrenceId',
        'payments.GatewayRecurrences.id',
      )
      .innerJoin(
        'payments.Recurrences',
        'payments.GatewayRecurrences.recurrenceId',
        'payments.Recurrences.id',
      )
      .select([
        'payments.Subscriptions.id',
        'payments.Subscriptions.status',
        'payments.Subscriptions.externalId',
        'payments.Subscriptions.trackingId',
        'payments.Subscriptions.createdAt',
      ])
      .where('payments.Subscriptions.gatewayBuyerId', '=', gatewayBuyer.id)
      .where((eb) =>
        eb.or([
          eb('payments.Subscriptions.externalId', '=', platform),
          eb('payments.Subscriptions.externalId', '=', subscriptionId),
        ]),
      )
      // .where('Subscriptions.externalId', '=', subscriptionId)
      .where('payments.Recurrences.offerId', '=', offer.id)
      .execute()

    const subscription = subscriptions.find((s) => s.externalId === subscriptionId)

    if (!subscription) {
      // If there are a subscription with the same gatewayBuyerId and offerId, update it
      if (subscriptions[0]) {
        return await trx
          .updateTable('payments.Subscriptions')
          .set('externalId', subscriptionId)
          .set('status', isCanceled ? 'canceled' : 'active')
          .where('id', '=', subscriptions[0].id)
          .returning(['id', 'status', 'externalId', 'trackingId', 'createdAt'])
          .executeTakeFirstOrThrow()
      }

      // If no subscription is found, create a new one
      const frequency = {
        1: 'monthly',
        3: 'quarterly',
        6: 'semi-annually',
        12: 'yearly',
      }
      // create a new gateway recurrence
      // can be created out of the db transaction because it is not linked to a specific buyer
      const gatewayRecurrence =
        await this.subscriptionService.firstOrCreateInternalGatewayRecurrence(
          {
            ...(offer.paymentMethods.recurrence || {
              duration: acessFor ? Math.round(acessFor / 30) : 12,
              interval: interval || 1,
              frequency:
                frequency[
                  offer.additionalInfo.renewalTime != null
                    ? (offer.additionalInfo.renewalTime as keyof typeof frequency)
                    : 1
                ],
              gracePeriod: trial || 0,
              tolerancePeriod: 1,
            }),
            amount: offer.newPrice || offer.originalPrice,
            setupAmount: 1,
            sellerId: offer.ownerId,
            offerId: offer.id,
          },
          gatewayId,
          platform,
        )

      return await trx
        .insertInto('payments.Subscriptions')
        .values([
          {
            gatewayBuyerId: gatewayBuyer.id,
            gatewayRecurrenceId: gatewayRecurrence.id,
            externalId: subscriptionId,
            status: isCanceled ? 'canceled' : 'active',
            createdAt: createdAt || new Date().toISOString(),
          },
        ])
        .returning(['id', 'status', 'externalId', 'trackingId', 'createdAt'])
        .executeTakeFirst()
    }

    if (subscription && isCanceled) {
      return await trx
        .updateTable('payments.Subscriptions')
        .set('status', 'canceled')
        .where('id', '=', subscription.id)
        .returning(['id', 'status', 'externalId', 'trackingId', 'createdAt'])
        .executeTakeFirstOrThrow()
    }

    return subscription
  }

  async giveAccess({
    ownerId,
    createUser,
    buyer,
    offer,
    method,
    leadId,
    gatewayName,
    transaction,
    subscription,
    logger,
  }: {
    ownerId: string
    createUser: boolean
    buyer: {
      id: string
      name: string
      email: string
      document?: string
      telephone?: { countryCode?: string; areaCode?: string; number?: string }
      address?: AddressSchema
    }
    offer: InternalCheckoutOfferType
    method?: TransactionType
    leadId: string
    gatewayName: string
    transaction?: {
      id: string
      externalId: string
      createdAt: Date
      trackingId: string | null
      subscriptionId: string | null
      status: string
    }
    subscription?: SubscriptionType
    logger: FastifyBaseLogger | null
  }): Promise<void> {
    const dispatcher = this.getDispatcher()
    if (ownerId === Env.CLICKMAX_OWNER_ID && createUser) {
      const [firstName, lastName] = buyer.name.split(/(?<=^\S+)\s/)

      await this.sendCreateUserEvent({
        id: buyer.id,
        firstName,
        lastName,
        email: buyer.email,
        buyer: { name: buyer.name },
        logger,
      })
    } else {
      logger?.warn(
        {
          ownerId,
          EnvOwner: Env.CLICKMAX_OWNER_ID,
          createUser,
          isOwner: ownerId === Env.CLICKMAX_OWNER_ID,
        },
        'Not giving access to buyer',
      )
    }

    if (!leadId || (!transaction && !subscription)) {
      return
    }

    let trackingId: string | null = null

    const eventPayload = {
      buyerEmail: buyer.email,
      buyerId: buyer!.id,
      buyerName: buyer.name,
      offerId: offer.id,
      ownerId: ownerId,
      projectId: offer.projectId,
      leadId: leadId,
    }

    if (transaction) {
      trackingId = transaction.trackingId
      dispatcher.dispatch(
        'checkout.transaction.paid.v1',
        {
          ...eventPayload,
          type: method,
          transactionId: transaction.id,
        },
        {
          mode: 'realtime',
          logger,
        },
      )
    }

    if (subscription) {
      trackingId = subscription?.trackingId
      await dispatcher.dispatch(
        'checkout.subscription.created.v1',
        {
          ...eventPayload,
          subscriptionId: subscription.id,
        },
        {
          mode: 'realtime',
          logger,
        },
      )
    }

    const tracking = trackingId
      ? await this.db
          .selectFrom('payments.Trackings')
          .where('id', '=', trackingId)
          .select([
            'affiliationHash',
            'utmSource',
            'utmCampaign',
            'utmMedium',
            'utmTerm',
            'utmContent',
            'pageId',
          ])
          .executeTakeFirst()
      : null

    const page = tracking?.pageId
      ? await this.db
          .selectFrom('api.Pages')
          .innerJoin('api.Domains', 'api.Pages.domainId', 'api.Domains.id')
          .select(['api.Pages.name as name', 'api.Pages.slug', 'api.Domains.name as domain'])
          .where('api.Pages.id', '=', tracking.pageId)
          .executeTakeFirst()
      : null

    const saleDate = transaction
      ? new Date(transaction.createdAt).toISOString()
      : new Date(subscription!.createdAt).toISOString()

    this.queues.webhook.add(
      'outgoingIngest',
      {
        ownerId: offer.ownerId,
        trigger: 'SALE_MADE',
        body: {
          email: buyer.email,
          document: buyer.document || '',
          firstName: buyer.name.split(' ')[0] || buyer.name,
          lastName: buyer.name.split(' ')[1] || '',
          phone:
            `${buyer.telephone?.countryCode}${buyer.telephone?.areaCode}${buyer.telephone?.number}` ||
            '',
          city: '',
          state: '',
          country: '',
          address: '',
          offerId: offer.id,
          productId: offer.productId,
          productName: offer.name,
          saleDate,
          price: offer.newPrice || offer.originalPrice,
          utmSource: tracking?.utmSource || '',
          utmMedium: tracking?.utmMedium || '',
          utmCampaign: tracking?.utmCampaign || '',
          utmTerm: tracking?.utmTerm || '',
          utmContent: tracking?.utmContent || '',
          pageUrl: page
            ? `https://${page.domain}/${page.slug}`
            : `${Env.VITE_PAYMENTS_BASE_URL}/${offer.hash}`,
          pageName: page ? page.name : '',
          gateway: gatewayName,
          orderBumps: [],
          transactionId: transaction ? transaction.id : subscription!.id,
        },
      },
      { attempts: 1 },
    )
  }

  private async addLegacyAccessToUser({
    ownerId,
    name,
    email,
    logger,
  }: {
    ownerId: string
    email: string
    name: string
    logger: FastifyBaseLogger | null
  }) {
    if (ownerId !== Env.CLICKMAX_OWNER_ID) {
      return false
    }

    const [firstName, lastName] = name.split(/(?<=^\S+)\s/)

    const buyer = await this.db
      .selectFrom('payments.Buyers')
      .select(['id', 'name'])
      .where('email', '=', email)
      .executeTakeFirst()

    await this.sendCreateUserEvent({
      id: buyer?.id,
      firstName,
      lastName,
      email,
      buyer: { name },
      logger,
    })

    return true
  }

  private async sendCreateUserEvent({
    id,
    firstName,
    lastName,
    email,
    buyer,
    logger,
  }: {
    id?: string
    firstName?: string
    lastName?: string
    email: string
    buyer: {
      name: string
    }
    logger: FastifyBaseLogger | null
  }) {
    await this.usersService.createUser(
      {
        id: id || randomUUID(),
        firstName: firstName || buyer.name.split(' ')[0] || '-',
        lastName: lastName || buyer.name.split(' ')[1] || '-',
        email,
      },
      logger,
    )
  }
}
