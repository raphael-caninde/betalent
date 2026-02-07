import { fromShortenToUUID, shortenId } from '@clickmax/api-utils'
import type { ApiKyselyDb } from '@clickmax/models/api'
import {
  type BasicPaginateInputSchema,
  paginate,
  paginateToLimitOffset,
} from '@clickmax/models/base'
import type { ClickmaxKyselyDb } from '@clickmax/models/clickmax'
import type { CrmKyselyDb } from '@clickmax/models/crm'
import {
  type CoproductionSplitStatusSchema,
  type PaymentsDb,
  type PaymentsKyselyDb,
  PaymentsQueries,
  type TransactionType,
} from '@clickmax/models/payments'
import {
  OFFER_TYPE_TRANSLATIONS,
  type ProductsKyselyDb,
  ProductsQueries,
} from '@clickmax/models/products'
import type {
  CheckoutBoletoGeneratedV1,
  CheckoutPixGeneratedV1,
  CheckoutTransactionPaidV1,
} from '@clickmax/payments-events'
import type { FastifyQueues } from '@clickmax/queues'
import type { StorageS3 } from '@clickmax/storage'
import { httpErrors } from '@fastify/sensible'
import type { Static } from '@sinclair/typebox'
import type { FastifyBaseLogger } from 'fastify'
import type { Redis } from 'ioredis'
import {
  type OrderByDirectionExpression,
  type OrderByExpression,
  sql,
  type Transaction,
} from 'kysely'
import { jsonArrayFrom } from 'kysely/helpers/postgres'
import type { CheckoutOfferBuyer } from '../checkout/models.js'
import type { CheckoutService } from '../checkout/services.js'
import type {
  DashboardMySalesExportCsv,
  DashboardMySalesQuerystring,
  DashboardMySalesResponse,
} from '../dashboard/models.js'
import type { createDispatcher, PaymentsEventDispatcher } from '../events/dispatcher.js'
import type { GatewayProvider } from '../gateways/providers/base.js'
import type { LeadService } from '../leads/services.js'
import type { SplitService } from '../splits/services.js'
import type { UsersService } from '../users/services.js'
import { DEFAULT_SPLIT_PERCENTAGE, defaultCurrency } from '../util/configs.js'
import { csvCell } from '../util/csv-value.js'
import { Env } from '../util/environment.js'
import { formatAddress } from '../util/formatAddress.js'
import { formatPaymentMethod } from '../util/formatPaymentMethod.js'
import { generateDateList } from '../util/generateDateList.js'
import { getCheckoutValues } from '../util/getCheckoutValues.js'
import { getPriorityOffer } from '../util/getPriorityOffer.js'
import type {
  AppInitialValues,
  CreateTransaction,
  getTransactionResponse,
  InitialValues,
  PaymentMethodReceived,
  PaymentMethods,
  TransactionStatus,
  warrantyStatus,
} from './models.js'

export class TransactionService {
  private getDispatcher: () => PaymentsEventDispatcher

  constructor(
    private db: PaymentsKyselyDb,
    private productsDb: ProductsKyselyDb,
    private crmDb: CrmKyselyDb,
    private apiDb: ApiKyselyDb,
    private split: SplitService,
    private s3: StorageS3,
    private queues: FastifyQueues,
    private logger: FastifyBaseLogger,
    private redis: Redis,
    private leadService: LeadService,
    private checkoutService: CheckoutService,
    private clickmaxDb: ClickmaxKyselyDb,
    getDispatcher: () => PaymentsEventDispatcher,
    private usersService: UsersService,
  ) {
    this.getDispatcher = getDispatcher
  }

  async validateTransactionConfigs(paymentMethods: PaymentMethods, dto: PaymentMethodReceived) {
    const type = paymentMethods[dto.type]

    if (!type) {
      throw httpErrors.badRequest('Invalid payment method')
    }

    if (paymentMethods.recurrence) {
      throw httpErrors.badRequest('Invalid payment method')
    }

    if (!type.active) {
      throw httpErrors.badRequest('Payment method not active')
    }

    if (dto.type === 'credit' && !paymentMethods.credit.installments && dto.installments === 1) {
      return
    }

    if (dto.type === 'credit' && paymentMethods.credit.installments! < dto.installments) {
      throw httpErrors.badRequest('Invalid installments')
    }

    if (dto.type === 'credit' && (dto.installments > 12 || dto.installments < 1)) {
      throw httpErrors.badRequest('Invalid installments')
    }
  }

  async processTransactionPaid(
    ownerId: string,
    purchaseId: string,
    purchaseType: 'credit' | 'pix' | 'boleto' | 'subscription',
    buyer: CheckoutOfferBuyer,
    offerId: string,
    dispatcher: ReturnType<typeof createDispatcher>,
    log: FastifyBaseLogger | null,
  ) {
    const buyerEmail = buyer.email
    const buyerName = buyer.name
    const buyerPhone = buyer.telephone
    const buyerAddress = buyer.address
    const buyerDocument = buyer.document

    const [recurrence, offer, seller] = await Promise.all([
      purchaseType === 'subscription'
        ? this.db
            .selectFrom('Subscriptions')
            .innerJoin(
              'GatewayRecurrences',
              'Subscriptions.gatewayRecurrenceId',
              'GatewayRecurrences.id',
            )
            .innerJoin('Recurrences', 'GatewayRecurrences.recurrenceId', 'Recurrences.id')
            .innerJoin('GatewaySellers', (join) =>
              join
                .onRef('GatewaySellers.sellerId', '=', 'Recurrences.sellerId')
                .onRef('GatewaySellers.gatewayId', '=', 'GatewayRecurrences.gatewayId'),
            )
            .select([
              'Recurrences.duration',
              'GatewaySellers.externalId as gatewaySellerExternalId',
            ])
            .where('Subscriptions.id', '=', purchaseId)
            .where('GatewaySellers.deletedAt', 'is', null)
            .executeTakeFirst()
        : { duration: 1, gatewaySellerExternalId: '' },
      this.clickmaxDb
        .selectFrom('products.Offers')
        .leftJoin(
          'products.OfferDeliverables',
          'products.OfferDeliverables.offerId',
          'products.Offers.id',
        )
        .select(({ eb }) => [
          'products.Offers.id',
          'products.Offers.name',
          'products.Offers.originalPrice',
          'products.Offers.newPrice',
          'products.Offers.description',
          'products.Offers.salesCount',
          'products.Offers.firstSaleAt',
          'products.Offers.supportEmail',
          'products.Offers.ownerId',
          'products.Offers.type',
          jsonArrayFrom(
            eb
              .selectFrom('products.OfferDeliverables')
              .innerJoin(
                'products.Deliverables',
                'products.Deliverables.id',
                'products.OfferDeliverables.deliverablesId',
              )
              .select([
                'products.Deliverables.id',
                'products.Deliverables.category',
                'products.Deliverables.url',
                'products.Deliverables.title',
                'products.Deliverables.description',
                'products.Deliverables.type',
                'products.Deliverables.size',
                'products.Deliverables.links',
                'products.Deliverables.event',
                'products.Deliverables.email',
                'products.Deliverables.membership',
                'products.Deliverables.createdAt',
              ])
              .whereRef('products.OfferDeliverables.offerId', '=', eb.ref('products.Offers.id'))
              .where('products.Deliverables.deletedAt', 'is', null),
          ).as('deliverables'),
        ])
        .where('products.Offers.id', '=', offerId)
        .groupBy('products.Offers.id')
        .executeTakeFirstOrThrow(),
      this.clickmaxDb
        .selectFrom('payments.Sellers')
        .select('email')
        .where('id', '=', ownerId)
        .executeTakeFirstOrThrow(),
    ])

    const supportEmail = offer.supportEmail ? offer.supportEmail : seller.email

    if (
      offer.deliverables.length > 0 &&
      Env.CLICKMAX_IOPAY_SELLER_ID !== recurrence?.gatewaySellerExternalId
    ) {
      void dispatcher.dispatch(
        'hermes.send.template.email.v1',
        {
          to: buyerEmail,
          template: {
            alias: 'cm-generic-delivery',
            model: {
              name: buyerName,
              imgProduct: this.s3.projects.getUrl([ownerId, 'offers', offerId, 'thumbnail']),
              productName: offer.name,
              accessLink: Env.VITE_DELIVERY_BASE_URL,
              supportEmail,
              email: buyerEmail,
              offerType: OFFER_TYPE_TRANSLATIONS[offer.type].toUpperCase(),
            },
          },
        },
        {
          logger: log,
          mode: 'realtime',
        },
      )
    }

    const membershipDeliverable = offer.deliverables.find((d) => d.category === 'membership')

    if (membershipDeliverable?.membership) {
      void dispatcher.dispatch(
        'membership.user.creation.v1',
        {
          buyer: {
            name: buyerName!,
            email: buyerEmail!,
            document: buyerDocument,
            telephone: buyerPhone,
            address: buyerAddress,
          },
          offer: {
            platform: membershipDeliverable.membership.platform,
            url: membershipDeliverable.url,
            productId: membershipDeliverable.membership.productId!,
            tokens: {
              apiKey: membershipDeliverable.membership.tokens!.apiKey!,
              apiSecret: membershipDeliverable.membership.tokens!.apiSecret,
            },
          },
        },
        { logger: log, mode: 'realtime' },
      )
    }

    await this.productsDb
      .updateTable('Offers')
      .set(() => ({
        salesCount: sql`sales_count + 1`,
        firstSaleAt: sql`COALESCE("first_sale_at", NOW())`,
      }))
      .$if(!offer.firstSaleAt, (qb) => qb.set({ pendingModeration: true }))
      .where('id', '=', offerId)
      .execute()
  }

  async updateTransactionStatusByExternalId(
    externalId: string,
    status: string,
    provider: GatewayProvider,
    log: FastifyBaseLogger | null,
  ) {
    const dispatcher = this.getDispatcher()

    return await this.db.transaction().execute(async (trx) => {
      let transaction = await trx
        .selectFrom('Transactions')
        .leftJoin('Subscriptions', 'Transactions.subscriptionId', 'Subscriptions.id')
        .innerJoin('GatewayBuyers', 'Transactions.gatewayBuyerId', 'GatewayBuyers.id')
        .innerJoin('Buyers', 'GatewayBuyers.buyerId', 'Buyers.id')
        .innerJoin('Gateways', 'GatewayBuyers.gatewayId', 'Gateways.id')
        .innerJoin('GatewaySellers', 'Transactions.gatewaySellerId', 'GatewaySellers.id')
        .innerJoin('Sellers', 'GatewaySellers.sellerId', 'Sellers.id')
        .select([
          'Transactions.id as transactionId',
          'Transactions.status',
          'Transactions.type',
          'Transactions.offerId',
          'Transactions.orderBumpIds',
          'Transactions.trackingId',
          'Transactions.createdAt',
          'GatewayBuyers.buyerId',
          'Buyers.email as buyerEmail',
          'Buyers.name as buyerName',
          'Buyers.telephone as buyerPhone',
          'Buyers.address as buyerAddress',
          'Buyers.document as buyerDocument',
          'Transactions.createdAt as purchaseDate',
          'Subscriptions.externalId as subscriptionExternalId',
          'Sellers.email as sellerEmail',
          'Gateways.name as gatewayName',
        ])
        .where('Transactions.externalId', '=', externalId)
        .executeTakeFirst()

      if (!transaction) {
        try {
          const { amount, customer, createdAt } = await provider.getTransactionDetails({
            transactionId: externalId,
          })

          const createdPlus6Hours = new Date(createdAt.getTime() + 6 * 60 * 60 * 1000)

          if (!customer) {
            log?.error(
              `Transaction ${externalId} does not have a customer associated, cannot update status`,
            )
            throw httpErrors.notFound('Transaction not found')
          }

          transaction = await trx
            .selectFrom('Transactions')
            .leftJoin('Subscriptions', 'Transactions.subscriptionId', 'Subscriptions.id')
            .innerJoin('GatewayBuyers', 'Transactions.gatewayBuyerId', 'GatewayBuyers.id')
            .innerJoin('Buyers', 'GatewayBuyers.buyerId', 'Buyers.id')
            .innerJoin('Gateways', 'GatewayBuyers.gatewayId', 'Gateways.id')
            .innerJoin('GatewaySellers', 'Transactions.gatewaySellerId', 'GatewaySellers.id')
            .innerJoin('Sellers', 'GatewaySellers.sellerId', 'Sellers.id')
            .select([
              'Transactions.id as transactionId',
              'Transactions.status',
              'Transactions.type',
              'Transactions.offerId',
              'Transactions.orderBumpIds',
              'Transactions.trackingId',
              'Transactions.createdAt',
              'GatewayBuyers.buyerId',
              'Buyers.email as buyerEmail',
              'Buyers.name as buyerName',
              'Buyers.telephone as buyerPhone',
              'Buyers.address as buyerAddress',
              'Buyers.document as buyerDocument',
              'Transactions.createdAt as purchaseDate',
              'Subscriptions.externalId as subscriptionExternalId',
              'Sellers.email as sellerEmail',
              'Gateways.name as gatewayName',
            ])
            .where('GatewayBuyers.externalId', '=', customer)
            .where((eb) => eb.between('Transactions.createdAt', createdAt, createdPlus6Hours))
            .where('Transactions.amount', '=', amount)
            .executeTakeFirstOrThrow()
        } catch (error) {
          log?.error(error, 'Error getting transaction details')
          throw httpErrors.notFound('Transaction not found')
        }
      }

      const {
        transactionId,
        status: currentStatus,
        type,
        offerId,
        orderBumpIds,
        trackingId,
        buyerId,
        buyerEmail,
        buyerName,
        buyerPhone,
        buyerAddress,
        buyerDocument,
        purchaseDate,
        subscriptionExternalId,
        sellerEmail,
        gatewayName,
      } = transaction

      if (currentStatus === status) {
        return
      }

      await trx
        .updateTable('Transactions')
        .set({
          status,
          externalId,
          updatedAt: new Date(),
        })
        .where('id', '=', transactionId)
        .execute()

      await trx.insertInto('TransactionHistories').values({ transactionId, status }).execute()

      const {
        ownerId,
        productName,
        originalPrice,
        newPrice,
        projectId,
        productId,
        hash,
        supportEmail: offerSupportEmail,
      } = await this.productsDb
        .selectFrom('Offers')
        .innerJoin('Products', 'Products.id', 'Offers.productId')
        .select([
          'Offers.ownerId',
          'Offers.name as productName',
          'Offers.originalPrice',
          'Offers.newPrice',
          'Offers.hash',
          'Offers.supportEmail',
          'Products.projectId',
          'Products.id as productId',
        ])
        .where('Offers.id', '=', offerId)
        .executeTakeFirstOrThrow()

      const lead = await this.leadService.getOrCreateLead(
        {
          ownerId,
          projectId,
          email: buyerEmail,
          fullName: buyerName,
          telephone: buyerPhone,
          buyerId,
        },
        log,
      )

      const supportEmail = offerSupportEmail || sellerEmail

      const commonWebhookData = {
        ownerId,
        body: {
          buyerId,
          leadId: lead.id,
          email: buyerEmail,
          name: buyerName,
          phone: `${buyerPhone.countryCode}${buyerPhone.areaCode}${buyerPhone.number}`,
          document: buyerDocument,
          city: buyerAddress.city,
          state: buyerAddress.state,
          country: buyerAddress.country,
          address: formatAddress(buyerAddress),
          offerId,
          productId,
          productName: productName,
          price: newPrice || originalPrice,
          transactionId: transactionId,
          gateway: gatewayName,
          cancelledDate: new Date().toISOString(),
        },
      }

      if (status === 'paid') {
        // Offers que dão acesso à Clickmax
        if (
          ownerId === Env.CLICKMAX_OWNER_ID &&
          ![
            Env.MONEY_CLUB_OFFER_ID,
            Env.MONEY_CLUB_BUMP_OFFER_ID,
            'a8d26159-0d42-4459-8992-f88221b082b9', // Money Club Semestral
            '011ba55b-30c5-4251-a00c-08c05b499e16', // Biblioteca de Prompts
            '99af2f0e-44e7-45ae-9520-49d63303ce2e', // Furion Recorrente
            '74a46c8d-3a67-43ae-8d17-2598bccf2572', // Checklist de Lançamento de Micro-Oferta
            '6b0a5370-ec07-4dcb-8f55-94fcd9e4d315', // Mindset Outlier
            'c393e64c-a34d-4192-bec1-f4deaa5abd86', // Mindset Outlier - 01
          ].includes(offerId)
        ) {
          const [firstName, lastName] = buyerName.split(/(?<=^\S+)\s/)
          await this.usersService.createUser(
            {
              id: buyerId,
              firstName: firstName || buyerName,
              lastName: lastName || '-',
              email: buyerEmail,
            },
            log,
          )
        }

        const orderBumps = orderBumpIds.length
          ? await this.productsDb
              .selectFrom('Offers')
              .select([
                'Offers.id',
                'Offers.originalPrice',
                'Offers.newPrice',
                'Offers.productId',
                'Offers.name',
              ])
              .where('Offers.id', 'in', orderBumpIds)
              .execute()
          : []

        if (type !== 'credit') {
          const { subtotal, discount, total } = getCheckoutValues(
            {
              id: offerId,
              originalPrice,
              newPrice,
            },
            orderBumps,
          )

          // purchase confirmation email
          void dispatcher.dispatch(
            'hermes.send.template.email.v1',
            {
              to: buyerEmail,
              template: {
                alias: 'cm-finalize-purchase-credit-template',
                model: {
                  productName,
                  transactionId,
                  purchaseDate: purchaseDate.toISOString(),
                  subtotal,
                  discount,
                  total,
                  supportEmail:
                    ownerId === Env.CLICKMAX_OWNER_ID ? Env.CLICKMAX_SUPPORT_EMAIL : supportEmail,
                  email: buyerEmail,
                },
              },
            },
            {
              logger: log,
              mode: 'realtime',
            },
          )
        }

        const eventPayload = {
          buyerEmail,
          buyerId,
          buyerName,
          offerId,
          ownerId,
          projectId,
          transactionId,
          type,
          leadId: lead.id,
        }

        const tracking = await trx
          .selectFrom('Trackings')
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

        const page = tracking?.pageId
          ? await this.apiDb
              .selectFrom('Pages')
              .innerJoin('Domains', 'Pages.domainId', 'Domains.id')
              .select(['Pages.name as name', 'Pages.slug', 'Domains.name as domain'])
              .where('Pages.id', '=', tracking.pageId)
              .executeTakeFirst()
          : null

        void dispatcher.dispatch(
          'checkout.transaction.paid.v1',
          { ...eventPayload, orderBumps: orderBumps.map(({ id }) => id) },
          {
            mode: 'realtime',
            logger: log,
          },
        )

        this.queues.webhook.add(
          'outgoingIngest',
          {
            ownerId,
            trigger: 'SALE_MADE',
            body: {
              email: buyerEmail,
              document: buyerDocument,
              firstName: buyerName.split(' ')[0] || buyerName,
              lastName: buyerName.split(' ')[1] || '',
              phone: `${buyerPhone?.countryCode}${buyerPhone?.areaCode}${buyerPhone?.number}` || '',
              city: buyerAddress.city,
              state: buyerAddress.state,
              country: buyerAddress.country,
              address: formatAddress(buyerAddress),
              offerId: offerId,
              productId: productId,
              productName: productName,
              saleDate: new Date(transaction.createdAt).toISOString(),
              price: newPrice || originalPrice,
              utmSource: tracking?.utmSource || '',
              utmMedium: tracking?.utmMedium || '',
              utmCampaign: tracking?.utmCampaign || '',
              utmTerm: tracking?.utmTerm || '',
              utmContent: tracking?.utmContent || '',
              pageUrl: page
                ? `https://${page.domain}/${page.slug}`
                : `${Env.VITE_PAYMENTS_BASE_URL}/${hash}`,
              pageName: page ? page.name : '',
              gateway: gatewayName,
              orderBumps: orderBumps.map((o) => ({
                offerId: o.id,
                productId: o.productId,
                price: o.newPrice || o.originalPrice,
                productName: o.name,
              })),
              transactionId,
            },
          },
          { attempts: 1 },
        )

        await this.processTransactionPaid(
          ownerId,
          transactionId,
          type,
          {
            email: buyerEmail,
            name: buyerName,
            telephone: buyerPhone,
            address: buyerAddress,
            document: buyerDocument,
          },
          offerId,
          dispatcher,
          log,
        )

        const offerIds = [offerId, ...orderBumpIds]

        for (const offerId of offerIds) {
          //todo: https://linear.app/bilhontech/issue/CXP-52/refatorar-criacao-de-produtos-outsider
          // Envio do webhook para o Outsider
          if (
            [
              Env.MONEY_CLUB_OFFER_ID,
              Env.MONEY_CLUB_BUMP_OFFER_ID,
              'a8d26159-0d42-4459-8992-f88221b082b9', // Money Club Semestral
              '011ba55b-30c5-4251-a00c-08c05b499e16', // Biblioteca de Prompts
              'af9b90e6-fffa-40d7-8d97-de9791e2df97', // Clickmax Personal 1 ano | Exclusivo Webinário | 40% OFF
              'da54a63b-3194-47dd-83ab-6a00996a3975', // Clickmax Business Anual com 40% de desconto + Bônus
              'cacea0a0-5b87-4e58-a6ce-85394f70c0d6', // Clickmax Personal Semestral
              '9e59a0b0-9dc0-401a-8ddc-3c0ce8c4220d', // Clickmax Personal Anual
              'a5ac0db1-e543-4559-bb2b-2e680c505c9e', // Máquina Milionária
              '2cb604e5-e528-4613-abd6-20dfdc901209', // Máquina Milionária - 01
              '6b0a5370-ec07-4dcb-8f55-94fcd9e4d315', // Mindset Outlier
              'c393e64c-a34d-4192-bec1-f4deaa5abd86', // Mindset Outlier - 01
              '05a62750-79e5-4efa-8c59-ae6ff7dd3b53', // Clickmax Personal | Anual (Oferta Principal) Upsell
              '42ee378c-953b-40ee-ae21-5273f8e4861e', // Clickmax Personal | Semestral Downsell
              '5e3cf735-a5a7-4bf4-aaae-68a112a2cf56', // Clickmax Personal | Anual (à vista) Upsell
              '0aa4c9b8-d848-42c5-8f24-397ec0120c42', // Clickmax Personal | Semestral (à vista) Downsell
              '6b985fab-f8f3-4c0a-9f7e-9b6a9215a989', // Oferta Webinário | Clickmax Business Trimestral
              'ce3c3789-5d7b-4a1a-8b14-a1c493f3963d', // Oferta Webinário | Clickmax Business Semestral
              '37b1cc21-9abc-41c4-8c09-00f287ff3d80', // Oferta Webinário | Clickmax Business Anual
              '09ab4bd4-f9e3-4a67-a8d5-ea1033de8147',
              'fbf5b503-f885-4071-842e-e4032d68f989',
            ].includes(offerId)
          ) {
            const payload = {
              id: transactionId,
              name: buyerName,
              email: buyerEmail,
              cpf: buyerDocument,
              telephone: buyerPhone,
              offerId,
            }

            this.logger.debug({ payload }, 'updateSubscriptionStatusByExternalId')

            this.queues.plan.add('outsiderSubscription', {
              payload,
              status: 'active',
            })
          }
        }
      } else if (status === 'canceled') {
        await dispatcher.dispatch(
          'checkout.refund.requested.v1',
          {
            buyerId,
            offerId,
            ownerId,
            projectId,
            transactionId,
            leadId: lead.id,
          },
          { logger: log, mode: 'realtime' },
        )

        const [recurrence, offer] = await Promise.all([
          subscriptionExternalId
            ? this.db
                .selectFrom('Subscriptions')
                .innerJoin(
                  'GatewayRecurrences',
                  'Subscriptions.gatewayRecurrenceId',
                  'GatewayRecurrences.id',
                )
                .innerJoin('Recurrences', 'GatewayRecurrences.recurrenceId', 'Recurrences.id')
                .select(['Recurrences.duration'])
                .where('Subscriptions.externalId', '=', subscriptionExternalId)
                .executeTakeFirst()
            : { duration: 1 },
          this.productsDb
            .selectFrom('Offers')
            .select(['Offers.name', 'Offers.originalPrice', 'Offers.newPrice'])
            .where('Offers.id', '=', offerId)
            .groupBy('Offers.id')
            .executeTakeFirstOrThrow(),
        ])

        // Pix and boleto expiration will be processed by workers
        if (type === 'credit') {
          const subtotal = defaultCurrency(offer.originalPrice)
          const discount = offer.newPrice
            ? defaultCurrency(offer.originalPrice).subtract(offer.newPrice)
            : defaultCurrency(0)

          const total = defaultCurrency(subtotal.intValue - discount.intValue)

          void dispatcher.dispatch(
            'hermes.send.template.email.v1',
            {
              to: buyerEmail,
              template: {
                alias: 'cm-purchase-refund-template',
                model: {
                  productName: offer.name,
                  transactionId,
                  purchaseDate: purchaseDate.toISOString(),
                  accessMonths: recurrence?.duration ?? 1,
                  subtotal: subtotal.toString(),
                  discount: discount.toString(),
                  total: total.toString(),
                  email: buyerEmail,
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

        /**
         * A API IOPay retorna status 'canceled' para reembolsos, o que requer
         * o disparo de dois webhooks distintos:
         * 1. SALE_CANCELLED - para notificar o cancelamento da venda
         * 2. REFUND_MADE - para notificar a efetivação do reembolso
         *
         * Ambos os eventos compartilham os mesmos dados do comprador e transação.
         */
        this.queues.webhook.add(
          'outgoingIngest',
          {
            ...commonWebhookData,
            trigger: 'SALE_CANCELLED',
          },
          { attempts: 1 },
        )

        this.queues.webhook.add(
          'outgoingIngest',
          {
            ...commonWebhookData,
            trigger: 'REFUND_MADE',
          },
          { attempts: 1 },
        )
      } else if (status === 'refunded') {
        await dispatcher.dispatch(
          'checkout.refund.requested.v1',
          {
            buyerId,
            offerId,
            ownerId,
            projectId,
            transactionId,
            leadId: lead.id,
          },
          { logger: log, mode: 'realtime' },
        )

        this.queues.webhook.add(
          'outgoingIngest',
          {
            ...commonWebhookData,
            trigger: 'REFUND_MADE',
          },
          { attempts: 1 },
        )
      } else if (status === 'chargedBack') {
        await dispatcher.dispatch(
          'checkout.chargeback.requested.v1',
          {
            buyerId,
            offerId,
            ownerId,
            projectId,
            transactionId,
            leadId: lead.id,
          },
          { logger: log, mode: 'realtime' },
        )

        this.queues.webhook.add(
          'outgoingIngest',
          {
            ...commonWebhookData,
            trigger: 'CHARGEBACK_REQUESTED',
          },
          { attempts: 1 },
        )
      }

      await this.redis.del(`{clickmax-accounts}:user:${buyerId}`)
    })
  }

  private async getAffiliations(
    affiliations: Array<{
      commission: number
      affiliateId: string | null
      offerId: string
      hash: string
      newPrice: number | null
      originalPrice: number
    }>,
    trx: Transaction<PaymentsDb>,
  ) {
    const affiliationSeller = await trx
      .selectFrom('GatewaySellers')
      .select(['id as gatewaySellerId', 'sellerId', 'externalId'])
      .where('sellerId', '=', affiliations[0]!.affiliateId)
      .where('GatewaySellers.deletedAt', 'is', null)
      .executeTakeFirst()

    const splitRulesAffiliationsPayload = affiliationSeller
      ? {
          sellerExternalId: affiliationSeller?.externalId,
          gatewaySellerId: affiliationSeller?.gatewaySellerId,
          offers: affiliations.map((a) => ({
            offerId: a.offerId,
            commission: a.commission,
            newPrice: a.newPrice,
            originalPrice: a.originalPrice,
          })),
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
    trx: Transaction<PaymentsDb>,
  ) {
    const coproductionSellers = await trx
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

  async createTransaction(
    provider: GatewayProvider,
    dto: CreateTransaction,
    coproductions: Array<{
      ownerId: string
      commission: number
      offerId: string
      newPrice: number | null
      originalPrice: number
    }>,
    affiliations: Array<{
      commission: number
      affiliateId: string | null
      offerId: string
      hash: string
      newPrice: number | null
      originalPrice: number
    }>,
    debtOffer?: { offerId: string; newPrice: number | null; originalPrice: number },
  ) {
    return await this.db.transaction().execute(async (trx) => {
      const offers = debtOffer
        ? [debtOffer]
        : await this.productsDb
            .selectFrom('Offers')
            .select(['Offers.id as offerId', 'Offers.newPrice', 'Offers.originalPrice'])
            .where('Offers.id', 'in', [dto.offerId, ...dto.orderBumpIds])
            .execute()

      const { id: gatewaySellerId, externalId: gatewaySellerExternalId } = await trx
        .selectFrom('GatewaySellers')
        .select(['id', 'externalId'])
        .where('sellerId', '=', dto.sellerId)
        .where('gatewayId', '=', provider.id)
        .where('GatewaySellers.deletedAt', 'is', null)
        .executeTakeFirstOrThrow()

      const today = new Date()
      today.setHours(0, 0, 0, 0)

      const paymentAlreadyExists = await this.db
        .selectFrom('Transactions')
        .select(['Transactions.id'])
        .where('Transactions.gatewayBuyerId', '=', dto.gatewayBuyerId)
        .where('Transactions.gatewaySellerId', '=', gatewaySellerId)
        .where('Transactions.offerId', '=', dto.offerId)
        .where('Transactions.status', '=', 'paid')
        .where('Transactions.createdAt', '>=', today) // only today
        .executeTakeFirst()

      if (paymentAlreadyExists && !debtOffer) {
        throw httpErrors.conflict('Payment already exists')
      }

      let coproductionSellers: Awaited<
        ReturnType<typeof this.getCoproductions>
      >['coproductionSellers'] = []
      let splitRulesCoproductionsPayload: Awaited<
        ReturnType<typeof this.getCoproductions>
      >['splitRulesCoproductionsPayload'] = []

      if (coproductions.length) {
        const response = await this.getCoproductions(coproductions, trx)
        coproductionSellers = response.coproductionSellers
        splitRulesCoproductionsPayload = response.splitRulesCoproductionsPayload
      }

      let affiliationSeller: Awaited<ReturnType<typeof this.getAffiliations>>['affiliationSeller'] =
        undefined
      let splitRulesAffiliationsPayload: Awaited<
        ReturnType<typeof this.getAffiliations>
      >['splitRulesAffiliationsPayload'] = undefined

      if (affiliations.length) {
        const response = await this.getAffiliations(affiliations, trx)
        affiliationSeller = response.affiliationSeller
        splitRulesAffiliationsPayload = response.splitRulesAffiliationsPayload
      }

      const splitRules = this.split.generateTransactionSplitRules(
        offers,
        gatewaySellerExternalId,
        splitRulesCoproductionsPayload,
        splitRulesAffiliationsPayload,
        dto.amount,
      )

      if (debtOffer) {
        this.logger.error(
          {
            ...(dto.type === 'credit'
              ? {
                  cardId: dto.cardExternalId,
                  installments: dto.installments,
                  type: dto.type,
                }
              : { type: dto.type }),
            customerId: dto.buyerExternalId,
            amount: dto.amount,
            currency: 'BRL',
            sellerId: Env.CLICKMAX_IOPAY_SELLER_ID,
            splitRules,
          },
          'Creating debit transaction',
        )
      }

      const currentTransaction = await provider.makeTransaction({
        ...(dto.type === 'credit'
          ? {
              cardId: dto.cardExternalId,
              installments: dto.installments,
              type: dto.type,
            }
          : { type: dto.type }),
        customerId: dto.buyerExternalId,
        amount: dto.amount,
        currency: 'BRL',
        sellerId: Env.CLICKMAX_IOPAY_SELLER_ID,
        splitRules,
      })

      let transactionId: string

      if (dto.transactionId) {
        const transaction = await trx
          .updateTable('Transactions')
          .set({
            offerId: dto.offerId,
            externalId: currentTransaction.id,
            type: dto.type,
            amount: dto.amount,
            status: currentTransaction.status,
            gatewaySellerId,
            gatewayBuyerId: dto.gatewayBuyerId,
            installments: dto.type === 'credit' ? dto.installments : undefined,
            gatewayBuyerCardId: dto.type === 'credit' ? dto.cardId : undefined,
            details: { ...currentTransaction, linkCheckout: dto.linkCheckout },
            orderBumpIds: dto.orderBumpIds,
            trackingId: dto.trackingId,
          })
          .where('id', '=', dto.transactionId)
          .returningAll()
          .executeTakeFirstOrThrow()

        transactionId = transaction.id
      } else {
        const transaction = await trx
          .insertInto('Transactions')
          .values({
            offerId: dto.offerId,
            externalId: currentTransaction.id,
            type: dto.type,
            amount: dto.amount,
            status: currentTransaction.status,
            gatewaySellerId,
            gatewayBuyerId: dto.gatewayBuyerId,
            installments: dto.type === 'credit' ? dto.installments : undefined,
            gatewayBuyerCardId: dto.type === 'credit' ? dto.cardId : undefined,
            details: { ...currentTransaction, linkCheckout: dto.linkCheckout },
            orderBumpIds: dto.orderBumpIds,
            trackingId: dto.trackingId,
          })
          .returningAll()
          .executeTakeFirstOrThrow()

        transactionId = transaction.id
      }

      await trx
        .insertInto('TransactionHistories')
        .values({
          transactionId,
          status: currentTransaction.status,
        })
        .execute()

      if (coproductions.length) {
        const coproductionsSplits: {
          transactionId: string
          gatewaySellerId: string
          amount: number
          commission: number
          status: Static<typeof CoproductionSplitStatusSchema>
        }[] = []

        for (const coproductionSeller of coproductionSellers) {
          const amount = splitRules.find(
            ({ sellerId, type }) =>
              sellerId === coproductionSeller.externalId && type === 'coproduction',
          )!.splitValue

          coproductionsSplits.push({
            transactionId,
            gatewaySellerId: coproductionSeller.gatewaySellerId,
            amount,
            commission: Math.floor((amount / dto.amount) * 100),
            status: 'completed' as const,
          })
        }
        await trx.insertInto('CoproductionSplits').values(coproductionsSplits).execute()
      }

      if (affiliations.length) {
        const amount = splitRules.find(
          ({ sellerId, type }) =>
            sellerId === affiliationSeller?.externalId && type === 'affiliation',
        )!.splitValue

        await trx
          .insertInto('AffiliateSplits')
          .values({
            transactionId,
            gatewaySellerId: affiliationSeller!.gatewaySellerId,
            amount,
            commission: Math.floor((amount / dto.amount) * 100),
          })
          .execute()
      }

      return { ...currentTransaction, id: transactionId }
    })
  }

  async getTransactionDetails(ownerId: string, id: string) {
    type Status =
      | 'pending'
      | 'paid'
      | 'canceled'
      | 'refunded'
      | 'chargedBack'
      | 'dispute'
      | 'failed'

    const [transaction, transactionHistories] = await Promise.all([
      this.db
        .selectFrom('GatewaySellers')
        .innerJoin('Transactions', 'Transactions.gatewaySellerId', 'GatewaySellers.id')
        .innerJoin('GatewayBuyers', 'Transactions.gatewayBuyerId', 'GatewayBuyers.id')
        .innerJoin('Buyers', 'GatewayBuyers.buyerId', 'Buyers.id')
        .leftJoin('Trackings', 'Trackings.id', 'Transactions.trackingId')
        .where('Transactions.id', '=', id)
        .where('GatewaySellers.sellerId', '=', ownerId)
        .where('GatewaySellers.deletedAt', 'is', null)
        .select([
          'Transactions.id',
          'Transactions.offerId',
          'Transactions.amount',
          'Transactions.status',
          'Transactions.type',
          'Transactions.installments',
          'Transactions.subscriptionId',
          'Transactions.orderBumpIds',
          'Buyers.name',
          'Buyers.email',
          'Buyers.document',
          'Buyers.telephone',
          'Buyers.address',
          'Trackings.utmCampaign',
          'Trackings.utmContent',
          'Trackings.utmMedium',
          'Trackings.utmSource',
          'Trackings.utmTerm',
        ])
        .executeTakeFirstOrThrow(),
      this.db
        .selectFrom('TransactionHistories')
        .select(['status', 'createdAt'])
        .$castTo<{ status: Status; createdAt: Date }>()
        .where('transactionId', '=', id)
        .orderBy('createdAt', 'asc')
        .execute(),
    ])

    const [affiliation, coproductions, offer, orderBumps] = await Promise.all([
      this.db
        .selectFrom('Transactions')
        .innerJoin('AffiliateSplits', 'AffiliateSplits.transactionId', 'Transactions.id')
        .innerJoin('GatewaySellers', 'GatewaySellers.id', 'AffiliateSplits.gatewaySellerId')
        .innerJoin('Sellers', 'GatewaySellers.sellerId', 'Sellers.id')
        .select([
          'AffiliateSplits.amount',
          'Sellers.firstName',
          'Sellers.lastName',
          'Sellers.email',
        ])
        .where('Transactions.id', '=', transaction.id)
        .where('Sellers.deletedAt', 'is', null)
        .where('GatewaySellers.deletedAt', 'is', null)
        .executeTakeFirst(),
      this.db
        .selectFrom('Transactions')
        .innerJoin('CoproductionSplits', 'CoproductionSplits.transactionId', 'Transactions.id')
        .innerJoin('GatewaySellers', 'GatewaySellers.id', 'CoproductionSplits.gatewaySellerId')
        .innerJoin('Sellers', 'GatewaySellers.sellerId', 'Sellers.id')
        .select([
          'CoproductionSplits.amount',
          'Sellers.firstName',
          'Sellers.lastName',
          'Sellers.email',
        ])
        .where('Transactions.id', '=', transaction.id)
        .where('Sellers.deletedAt', 'is', null)
        .where('GatewaySellers.deletedAt', 'is', null)
        .execute(),
      this.productsDb
        .selectFrom('Offers')
        .where('id', '=', transaction.offerId)
        .select(['name'])
        .executeTakeFirstOrThrow(),
      transaction.orderBumpIds.length > 0
        ? this.productsDb
            .selectFrom('Offers')
            .where('id', 'in', transaction.orderBumpIds)
            .select(['name'])
            .execute()
        : [],
    ])

    const value =
      transaction.type === 'credit'
        ? this.checkoutService.calculateTotalNetValue(
            transaction.amount / (transaction.installments || 1),
            transaction.installments || 1,
          )
        : transaction.amount
    const clickmaxFee = this.calculateClickmaxFee(value)

    return {
      id: transaction.id,
      product: offer.name,
      value,
      status: transaction.status as Status,
      subscriptionId: transaction.subscriptionId,
      orderBumps: orderBumps?.map((orderBump) => orderBump.name) || [],
      utm: {
        campaign: transaction.utmCampaign || undefined,
        content: transaction.utmContent || undefined,
        medium: transaction.utmMedium || undefined,
        source: transaction.utmSource || undefined,
        term: transaction.utmTerm || undefined,
      },
      buyer: {
        name: transaction.name,
        email: transaction.email,
        document: transaction.document,
        telephone: transaction.telephone,
        address: transaction.address,
      },
      clickmaxFee,
      history: transactionHistories,
      ...(transaction.type === 'credit'
        ? {
            type: transaction.type,
            installments: transaction.installments || 1,
            installmentValue: transaction.amount / (transaction.installments || 1),
          }
        : { type: transaction.type }),
      affiliation,
      coproductions,
    } satisfies getTransactionResponse
  }

  async getTransactionDetailsForRefund(ownerId: string, id: string) {
    const { gatewayName, amount, externalId, subscriptionId } = await this.db
      .selectFrom('GatewaySellers')
      .innerJoin('Transactions', 'Transactions.gatewaySellerId', 'GatewaySellers.id')
      .innerJoin('Gateways', 'Gateways.id', 'GatewaySellers.gatewayId')
      .where('Transactions.id', '=', id)
      .where('GatewaySellers.sellerId', '=', ownerId)
      .where('GatewaySellers.deletedAt', 'is', null)
      .where('Transactions.status', '=', 'paid')
      .where((eb) =>
        eb.or([eb('Transactions.type', '=', 'credit'), eb('Transactions.type', '=', 'pix')]),
      )
      .select([
        'Gateways.name as gatewayName',
        'Transactions.amount',
        'Transactions.externalId',
        'Transactions.subscriptionId',
      ])
      .executeTakeFirstOrThrow()

    if (subscriptionId) {
      const transactions = await this.db
        .selectFrom('Transactions')
        .innerJoin('Subscriptions', 'Subscriptions.id', 'Transactions.subscriptionId')
        .innerJoin(
          'GatewayRecurrences',
          'GatewayRecurrences.id',
          'Subscriptions.gatewayRecurrenceId',
        )
        .innerJoin('Recurrences', 'Recurrences.id', 'GatewayRecurrences.recurrenceId')
        .select(['Recurrences.setupAmount'])
        .where('Transactions.subscriptionId', '=', subscriptionId)
        .where('Transactions.status', '!=', 'pending')
        .execute()

      if (transactions?.length === 1) {
        return {
          gatewayName,
          amount: amount + (transactions[0]?.setupAmount || 0),
          externalId,
          subscriptionId,
        }
      }
    }

    return {
      gatewayName,
      amount,
      externalId,
      subscriptionId,
    }
  }

  private calculateClickmaxFee(value: number) {
    return value * 0.06
  }

  private resolveOrderByExpression(column: string, order: string) {
    const expression: OrderByExpression<PaymentsDb, 'Transactions', OrderByDirectionExpression>[] =
      []
    const orders = order?.split(',')
    column.split(',').forEach((value, index) => {
      expression.push(
        `${value} ${orders![index]}` as OrderByExpression<
          PaymentsDb,
          'Transactions',
          OrderByDirectionExpression
        >,
      )
    })
    return expression
  }

  async getTransactionsWithOffers(
    ownerId: string,
    input: BasicPaginateInputSchema,
    filters: {
      filterDate: Date
      range: string
      column?: string
      order?: string
      status?: string
      projectId?: string
      productId?: string
      client?: string
    },
    subscriptionId: string | undefined,
  ) {
    const { limit, offset } = paginateToLimitOffset(input)
    const { range, filterDate, order, column, client, productId, status = 'all' } = filters

    const offersFilter = productId
      ? await this.productsDb
          .selectFrom('Offers')
          .select('id')
          .where('Offers.productId', '=', productId)
          .execute()
      : []

    const transactions = await this.db
      .selectFrom('GatewaySellers')
      .innerJoin('Transactions', 'Transactions.gatewaySellerId', 'GatewaySellers.id')
      .innerJoin('GatewayBuyers', 'Transactions.gatewayBuyerId', 'GatewayBuyers.id')
      .innerJoin('Buyers', 'GatewayBuyers.buyerId', 'Buyers.id')
      .innerJoin('Gateways', 'Gateways.id', 'GatewayBuyers.gatewayId')
      .where('GatewaySellers.sellerId', '=', ownerId)
      .where('GatewaySellers.deletedAt', 'is', null)
      .$if(range !== 'all', (b) => b.where('Transactions.createdAt', '>=', filterDate))
      .$if(!!client, (b) =>
        b.where((eb) =>
          eb.or([
            eb('Buyers.name', 'like', `%${client}%`),
            eb('Buyers.email', 'like', `%${client}%`),
          ]),
        ),
      )
      .$if(!!productId && offersFilter.length > 0, (b) =>
        b.where(
          'Transactions.offerId',
          'in',
          offersFilter.map((offer) => offer.id),
        ),
      )
      .$if(status !== 'all', (b) => b.where('Transactions.status', '=', status!))
      .$if(!!subscriptionId, (query) =>
        query.where('Transactions.subscriptionId', '=', subscriptionId!),
      )
      .$if(!subscriptionId, (query) => query.where('Transactions.subscriptionId', 'is', null))
      .select(({ fn }) => [
        fn.countAll().over().$castTo<number>().as('total'),
        'Transactions.id',
        'Transactions.status',
        'Transactions.offerId',
        'Transactions.orderBumpIds',
        'Buyers.name',
        'Buyers.email',
        'Transactions.amount',
        'Transactions.subscriptionId',
        'Transactions.type',
        'Transactions.createdAt',
        'Gateways.name as gateway',
        'Transactions.installments',
      ])
      .orderBy(this.resolveOrderByExpression(column || 'createdAt', order || 'desc'))
      .limit(limit)
      .offset(offset)
      .execute()

    let affiliationSplits: Array<{
      id: string
      amount: number
      firstName: string
      lastName: string
      email: string
    }> = []
    let coproductionSplits: Array<{
      id: string
      amount: number
      firstName: string
      lastName: string
      email: string
    }> = []

    if (transactions.length) {
      ;[affiliationSplits, coproductionSplits] = await Promise.all([
        this.db
          .selectFrom('Transactions')
          .innerJoin('AffiliateSplits', 'AffiliateSplits.transactionId', 'Transactions.id')
          .innerJoin('GatewaySellers', 'GatewaySellers.id', 'AffiliateSplits.gatewaySellerId')
          .innerJoin('Sellers', 'GatewaySellers.sellerId', 'Sellers.id')
          .select([
            'Transactions.id',
            'AffiliateSplits.amount',
            'Sellers.firstName',
            'Sellers.lastName',
            'Sellers.email',
          ])
          .where(
            'Transactions.id',
            'in',
            transactions.map(({ id }) => id),
          )
          .where('Sellers.deletedAt', 'is', null)
          .where('GatewaySellers.deletedAt', 'is', null)
          .execute(),
        this.db
          .selectFrom('Transactions')
          .innerJoin('CoproductionSplits', 'CoproductionSplits.transactionId', 'Transactions.id')
          .innerJoin('GatewaySellers', 'GatewaySellers.id', 'CoproductionSplits.gatewaySellerId')
          .innerJoin('Sellers', 'GatewaySellers.sellerId', 'Sellers.id')
          .select([
            'Transactions.id',
            'CoproductionSplits.amount',
            'Sellers.firstName',
            'Sellers.lastName',
            'Sellers.email',
          ])
          .where(
            'Transactions.id',
            'in',
            transactions.map(({ id }) => id),
          )
          .where('Sellers.deletedAt', 'is', null)
          .where('GatewaySellers.deletedAt', 'is', null)
          .execute(),
      ])
    }

    const offerIds = transactions.reduce<Array<string>>((acc, { offerId, orderBumpIds }) => {
      if (!acc.includes(offerId)) {
        acc.push(offerId)
      }

      if (orderBumpIds.length) {
        for (const orderBumpId of orderBumpIds) {
          if (!acc.includes(orderBumpId)) {
            acc.push(orderBumpId)
          }
        }
      }

      return acc
    }, [])

    const offers = offerIds.length
      ? await this.productsDb.selectFrom('Offers').selectAll().where('id', 'in', offerIds).execute()
      : []

    return paginate(
      transactions.map((transaction) => {
        const affiliation = affiliationSplits.find(({ id }) => id === transaction.id)
        const coproductions = coproductionSplits.filter(({ id }) => id === transaction.id)
        const offer = offers.find(({ id }) => id === transaction.offerId)!
        const value =
          transaction.type === 'credit'
            ? this.checkoutService.calculateTotalNetValue(
                transaction.amount / (transaction.installments || 1),
                transaction.installments || 1,
              )
            : transaction.amount
        const clickmaxFee = this.calculateClickmaxFee(value)

        return {
          id: transaction.id,
          name: transaction.name,
          email: transaction.email,
          status: transaction.status,
          product: offer?.name || '-',
          orderBumps: offers
            .filter(({ id }) => transaction.orderBumpIds.includes(id))
            .map(({ name }) => name),
          value,
          ...(transaction.type === 'credit'
            ? {
                type: transaction.type,
                installments: transaction.installments || 1,
                installmentValue: transaction.amount / (transaction.installments || 1),
              }
            : { type: transaction.type }),
          subscriptionId: transaction.subscriptionId || null,
          utm: undefined, // TODO:
          createdAt: transaction.createdAt,
          affiliation,
          gateway: transaction.gateway,
          coproductions,
          clickmaxFee,
        }
      }),
      transactions?.[0]?.total || 0,
      input.perPage,
    )
  }

  async getTransactionsWithOffersAffiliate(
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

    const transactions = await this.db
      .selectFrom('TransactionPosterioriSplits')
      .innerJoin('Transactions', 'Transactions.id', 'TransactionPosterioriSplits.transactionId')
      .innerJoin('AffiliateSplits', (eb) =>
        eb
          .onRef('Transactions.subscriptionId', '=', 'AffiliateSplits.subscriptionId')
          .onRef(
            'AffiliateSplits.gatewaySellerId',
            '=',
            'TransactionPosterioriSplits.gatewaySellerId',
          ),
      )
      .innerJoin('GatewayBuyers', 'Transactions.gatewayBuyerId', 'GatewayBuyers.id')
      .innerJoin(
        'GatewaySellers',
        'GatewaySellers.id',
        'TransactionPosterioriSplits.gatewaySellerId',
      )
      .innerJoin('Buyers', 'GatewayBuyers.buyerId', 'Buyers.id')
      .$if(range !== 'all', (b) => b.where('Transactions.createdAt', '>=', filterDate))
      .$if(!!client, (b) =>
        b.where((eb) =>
          eb.or([
            eb('Buyers.name', 'like', `%${client}%`),
            eb('Buyers.email', 'like', `%${client}%`),
          ]),
        ),
      )
      .$if(!!productId && offersFilter.length > 0, (b) =>
        b.where(
          'Transactions.offerId',
          'in',
          offersFilter.map((offer) => offer.id),
        ),
      )
      .$if(status !== 'all', (b) => b.where('Transactions.status', '=', status!))
      .where('GatewaySellers.sellerId', '=', ownerId)
      .select(({ fn }) => [
        fn.countAll().over().$castTo<number>().as('total'),
        'AffiliateSplits.amount as affiliateAmount',
        'Transactions.id',
        'Transactions.status',
        'Transactions.offerId',
        'Buyers.name',
        'Buyers.email',
        'Transactions.amount',
        'Transactions.subscriptionId',
        'Transactions.type',
        'Transactions.createdAt',
      ])
      .orderBy(this.resolveOrderByExpression(column || 'createdAt', order || 'desc'))
      .limit(limit)
      .offset(offset)
      .execute()

    const offerIds = transactions.reduce<Array<string>>((acc, { offerId }) => {
      if (!acc.includes(offerId)) {
        acc.push(offerId)
      }

      return acc
    }, [])

    const offers = offerIds.length
      ? await this.productsDb.selectFrom('Offers').selectAll().where('id', 'in', offerIds).execute()
      : []

    return paginate(
      transactions.map((transaction) => {
        return {
          id: transaction.id,
          name: transaction.name,
          email: transaction.email,
          status: transaction.status,
          product: offers.find(({ id }) => id === transaction.offerId)?.name || '-',
          value: transaction.amount,
          affiliateValue: transaction.affiliateAmount,
          type: transaction.type,
          subscriptionId: transaction.subscriptionId || undefined,
          utm: undefined, // TODO:
          createdAt: transaction.createdAt,
          clickmaxFee: this.calculateClickmaxFee(transaction.amount),
        }
      }),
      transactions?.[0]?.total || 0,
      input.perPage,
    )
  }

  private async getOwnerExclusiveTransactions({
    ownerId,
    range,
    filterDate,
    lastTransactionFilterDate,
    offersFilter,
    client,
    productId,
    status,
    isClickmaxFeeApplied,
    isGroupedByDay = false,
  }: {
    ownerId: string
    range: string
    filterDate: Date
    lastTransactionFilterDate: Date | null
    offersFilter: Array<{ id: string }>
    client?: string
    productId?: string
    status?: string
    isClickmaxFeeApplied: boolean
    isGroupedByDay?: boolean
  }) {
    return this.db
      .selectFrom('Transactions')
      .innerJoin('GatewaySellers', 'GatewaySellers.id', 'Transactions.gatewaySellerId')
      .innerJoin('GatewayBuyers', 'GatewayBuyers.id', 'Transactions.gatewayBuyerId')
      .innerJoin('Buyers', 'Buyers.id', 'GatewayBuyers.buyerId')
      .leftJoin('AffiliateSplits', (join) =>
        join.on((eb) =>
          eb.or([
            eb('Transactions.subscriptionId', '=', eb.ref('AffiliateSplits.subscriptionId')),
            eb('Transactions.id', '=', eb.ref('AffiliateSplits.transactionId')),
          ]),
        ),
      )
      .leftJoin('CoproductionSplits', (join) =>
        join.on((eb) =>
          eb.or([
            eb('Transactions.subscriptionId', '=', eb.ref('CoproductionSplits.subscriptionId')),
            eb('Transactions.id', '=', eb.ref('CoproductionSplits.transactionId')),
          ]),
        ),
      )
      .select((eb) => [
        eb.fn.countAll().$castTo<string>().as('total'),
        'Transactions.status',
        eb.fn
          .sum(
            eb(
              eb.cast<number>(
                eb.val(isClickmaxFeeApplied ? DEFAULT_SPLIT_PERCENTAGE : 100),
                'integer',
              ),
              '*',
              eb(eb.cast<number>(eb.ref('Transactions.amount'), 'integer'), '/', 100),
            ),
          )
          .$castTo<string>()
          .as('amount'),
      ])
      .$if(!isGroupedByDay, (eb) =>
        eb.select((qb) => [
          'Transactions.offerId',
          qb.fn('to_char', ['Transactions.createdAt', qb.val('YYYY-MM')]).as('date'),
        ]),
      )
      .$if(isGroupedByDay, (eb) =>
        eb.select((qb) => [
          qb.fn('to_char', ['Transactions.createdAt', qb.val('YYYY-MM-DD')]).as('date'),
        ]),
      )
      .$if(!lastTransactionFilterDate && range !== 'all', (b) =>
        b.where('Transactions.createdAt', '>=', filterDate),
      )
      .$if(!!lastTransactionFilterDate && range !== 'all', (b) =>
        b
          .where('Transactions.createdAt', '>=', lastTransactionFilterDate)
          .where('Transactions.createdAt', '<', filterDate),
      )
      .$if(!!client, (b) =>
        b.where((eb) =>
          eb.or([
            eb('Buyers.name', 'like', `%${client}%`),
            eb('Buyers.email', 'like', `%${client}%`),
          ]),
        ),
      )
      .$if(!!productId && offersFilter.length > 0, (b) =>
        b.where(
          'Transactions.offerId',
          'in',
          offersFilter.map((offer) => offer.id),
        ),
      )
      .$if(status !== 'all', (b) => b.where('Transactions.status', '=', status!))
      .$if(!isGroupedByDay, (eb) =>
        eb.groupBy(['Transactions.status', 'date', 'Transactions.offerId']),
      )
      .$if(isGroupedByDay, (eb) =>
        eb.groupBy(['Transactions.status', 'date']).orderBy('date', 'asc'),
      )
      .where('GatewaySellers.sellerId', '=', ownerId)
      .where('GatewaySellers.deletedAt', 'is', null)
      .where('AffiliateSplits.transactionId', 'is', null)
      .where('AffiliateSplits.subscriptionId', 'is', null)
      .where('CoproductionSplits.transactionId', 'is', null)
      .where('CoproductionSplits.subscriptionId', 'is', null)
      .execute()
  }

  private async getAffiliatesTransactions({
    ownerId,
    range,
    filterDate,
    lastTransactionFilterDate,
    offersFilter,
    client,
    productId,
    status,
    isClickmaxFeeApplied,
    isAffiliateSplitApplied,
    isGroupedByDay = false,
  }: {
    ownerId: string
    range: string
    filterDate: Date
    lastTransactionFilterDate: Date | null
    offersFilter: Array<{ id: string }>
    client?: string
    productId?: string
    status?: string
    isClickmaxFeeApplied: boolean
    isAffiliateSplitApplied: boolean
    isGroupedByDay?: boolean
  }) {
    return this.db
      .selectFrom('Transactions')
      .innerJoin('GatewaySellers', 'GatewaySellers.id', 'Transactions.gatewaySellerId')
      .innerJoin('AffiliateSplits', (join) =>
        join.on((eb) =>
          eb.or([
            eb('Transactions.subscriptionId', '=', eb.ref('AffiliateSplits.subscriptionId')),
            eb('Transactions.id', '=', eb.ref('AffiliateSplits.transactionId')),
          ]),
        ),
      )
      .leftJoin('CoproductionSplits', (join) =>
        join.on((eb) =>
          eb.or([
            eb('Transactions.subscriptionId', '=', eb.ref('CoproductionSplits.subscriptionId')),
            eb('Transactions.id', '=', eb.ref('CoproductionSplits.transactionId')),
          ]),
        ),
      )
      .innerJoin('GatewayBuyers', 'Transactions.gatewayBuyerId', 'GatewayBuyers.id')
      .innerJoin('Buyers', 'GatewayBuyers.buyerId', 'Buyers.id')
      .select((eb) => [
        eb.fn.countAll().$castTo<string>().as('total'),
        'Transactions.status',
        eb.fn
          .sum(
            eb(
              eb(
                eb.cast<number>(
                  eb.val(isClickmaxFeeApplied ? DEFAULT_SPLIT_PERCENTAGE : 100),
                  'integer',
                ),
                '*',
                eb(eb.cast<number>(eb.ref('Transactions.amount'), 'integer'), '/', 100),
              ),
              '-',
              eb.val(
                isAffiliateSplitApplied
                  ? eb.cast<number>(eb.ref('AffiliateSplits.amount'), 'integer')
                  : 0,
              ),
            ),
          )
          .$castTo<string>()
          .as('amount'),
      ])
      .$if(!isGroupedByDay, (eb) =>
        eb.select((qb) => [
          'Transactions.offerId',
          qb.fn('to_char', ['Transactions.createdAt', qb.val('YYYY-MM')]).as('date'),
        ]),
      )
      .$if(isGroupedByDay, (eb) =>
        eb.select((qb) => [
          qb.fn('to_char', ['Transactions.createdAt', qb.val('YYYY-MM-DD')]).as('date'),
        ]),
      )
      .$if(!lastTransactionFilterDate && range !== 'all', (b) =>
        b.where('Transactions.createdAt', '>=', filterDate),
      )
      .$if(!!lastTransactionFilterDate && range !== 'all', (b) =>
        b
          .where('Transactions.createdAt', '>=', lastTransactionFilterDate)
          .where('Transactions.createdAt', '<', filterDate),
      )
      .$if(!!client, (b) =>
        b.where((eb) =>
          eb.or([
            eb('Buyers.name', 'like', `%${client}%`),
            eb('Buyers.email', 'like', `%${client}%`),
          ]),
        ),
      )
      .$if(!!productId && offersFilter.length > 0, (b) =>
        b.where(
          'Transactions.offerId',
          'in',
          offersFilter.map((offer) => offer.id),
        ),
      )
      .$if(status !== 'all', (b) => b.where('Transactions.status', '=', status!))
      .$if(!isGroupedByDay, (eb) =>
        eb.groupBy(['Transactions.status', 'date', 'Transactions.offerId']),
      )
      .$if(isGroupedByDay, (eb) =>
        eb.groupBy(['Transactions.status', 'date']).orderBy('date', 'asc'),
      )
      .where('GatewaySellers.sellerId', '=', ownerId)
      .where('GatewaySellers.deletedAt', 'is', null)
      .where('CoproductionSplits.transactionId', 'is', null)
      .where('CoproductionSplits.subscriptionId', 'is', null)
      .execute()
  }

  private async getCoproducersTransactions({
    ownerId,
    range,
    filterDate,
    lastTransactionFilterDate,
    offersFilter,
    client,
    productId,
    status,
    isClickmaxFeeApplied,
    isCoproductionSplitApplied,
    isGroupedByDay = false,
  }: {
    ownerId: string
    range: string
    filterDate: Date
    lastTransactionFilterDate: Date | null
    offersFilter: Array<{ id: string }>
    client?: string
    productId?: string
    status?: string
    isClickmaxFeeApplied: boolean
    isCoproductionSplitApplied: boolean
    isGroupedByDay?: boolean
  }) {
    const coproductionQuery = await this.db
      .selectFrom('Transactions')
      .innerJoin('GatewaySellers', 'GatewaySellers.id', 'Transactions.gatewaySellerId')
      .innerJoin('CoproductionSplits', (join) =>
        join.on((eb) =>
          eb.or([
            eb('Transactions.subscriptionId', '=', eb.ref('CoproductionSplits.subscriptionId')),
            eb('Transactions.id', '=', eb.ref('CoproductionSplits.transactionId')),
          ]),
        ),
      )
      .leftJoin('AffiliateSplits', (join) =>
        join.on((eb) =>
          eb.or([
            eb('Transactions.subscriptionId', '=', eb.ref('AffiliateSplits.subscriptionId')),
            eb('Transactions.id', '=', eb.ref('AffiliateSplits.transactionId')),
          ]),
        ),
      )
      .innerJoin('GatewayBuyers', 'Transactions.gatewayBuyerId', 'GatewayBuyers.id')
      .innerJoin('Buyers', 'GatewayBuyers.buyerId', 'Buyers.id')
      .select((eb) => [
        eb.fn.countAll().$castTo<string>().as('total'),
        'Transactions.id',
        'Transactions.status',
        'Transactions.amount',
        eb.fn.sum('CoproductionSplits.amount').$castTo<number>().as('coproductionAmount'),
      ])
      .$if(!isGroupedByDay, (eb) =>
        eb.select((qb) => [
          'Transactions.offerId',
          qb.fn('to_char', ['Transactions.createdAt', qb.val('YYYY-MM')]).as('date'),
        ]),
      )
      .$if(isGroupedByDay, (eb) =>
        eb.select((qb) => [
          qb.fn('to_char', ['Transactions.createdAt', qb.val('YYYY-MM-DD')]).as('date'),
        ]),
      )
      .$if(!lastTransactionFilterDate && range !== 'all', (b) =>
        b.where('Transactions.createdAt', '>=', filterDate),
      )
      .$if(!!lastTransactionFilterDate && range !== 'all', (b) =>
        b
          .where('Transactions.createdAt', '>=', lastTransactionFilterDate)
          .where('Transactions.createdAt', '<', filterDate),
      )
      .$if(!!client, (b) =>
        b.where((eb) =>
          eb.or([
            eb('Buyers.name', 'like', `%${client}%`),
            eb('Buyers.email', 'like', `%${client}%`),
          ]),
        ),
      )
      .$if(!!productId && offersFilter.length > 0, (b) =>
        b.where(
          'Transactions.offerId',
          'in',
          offersFilter.map((offer) => offer.id),
        ),
      )
      .$if(status !== 'all', (b) => b.where('Transactions.status', '=', status!))
      .where('GatewaySellers.sellerId', '=', ownerId)
      .where('GatewaySellers.deletedAt', 'is', null)
      .where('AffiliateSplits.transactionId', 'is', null)
      .where('AffiliateSplits.subscriptionId', 'is', null)
      .$if(!isGroupedByDay, (eb) =>
        eb.groupBy(['Transactions.id', 'Transactions.status', 'date', 'Transactions.offerId']),
      )
      .$if(isGroupedByDay, (eb) =>
        eb.groupBy(['Transactions.id', 'Transactions.status', 'date']).orderBy('date', 'asc'),
      )
      .execute()

    return coproductionQuery.map(({ status, amount, coproductionAmount, date, offerId, total }) => {
      return {
        total,
        status,
        offerId,
        date,
        amount: (
          ((isClickmaxFeeApplied ? DEFAULT_SPLIT_PERCENTAGE : 100) / 100) * amount -
            (isCoproductionSplitApplied ? coproductionAmount : 0) || 0
        ).toString(),
      }
    })
  }

  private async getTransactionsWithAffiliatesAndCoproducers({
    ownerId,
    range,
    filterDate,
    lastTransactionFilterDate,
    offersFilter,
    client,
    productId,
    status,
    isClickmaxFeeApplied,
    isAffiliateSplitApplied,
    isCoproductionSplitApplied,
    isGroupedByDay = false,
  }: {
    ownerId: string
    range: string
    filterDate: Date
    lastTransactionFilterDate: Date | null
    offersFilter: Array<{ id: string }>
    client?: string
    productId?: string
    status?: string
    isClickmaxFeeApplied: boolean
    isAffiliateSplitApplied: boolean
    isCoproductionSplitApplied: boolean
    isGroupedByDay?: boolean
  }) {
    const affiliationAndCoproductionQuery = await this.db
      .selectFrom('Transactions')
      .innerJoin('GatewaySellers', 'GatewaySellers.id', 'Transactions.gatewaySellerId')
      .innerJoin('CoproductionSplits', (join) =>
        join.on((eb) =>
          eb.or([
            eb('Transactions.subscriptionId', '=', eb.ref('CoproductionSplits.subscriptionId')),
            eb('Transactions.id', '=', eb.ref('CoproductionSplits.transactionId')),
          ]),
        ),
      )
      .innerJoin('AffiliateSplits', (join) =>
        join.on((eb) =>
          eb.or([
            eb('Transactions.subscriptionId', '=', eb.ref('AffiliateSplits.subscriptionId')),
            eb('Transactions.id', '=', eb.ref('AffiliateSplits.transactionId')),
          ]),
        ),
      )
      .innerJoin('GatewayBuyers', 'Transactions.gatewayBuyerId', 'GatewayBuyers.id')
      .innerJoin('Buyers', 'GatewayBuyers.buyerId', 'Buyers.id')
      .select((eb) => [
        eb.fn.countAll().$castTo<string>().as('total'),
        'Transactions.id',
        'Transactions.status',
        'Transactions.amount',
        eb.fn.sum('AffiliateSplits.amount').$castTo<number>().as('affiliationAmount'),
        eb.fn.sum('CoproductionSplits.amount').$castTo<number>().as('coproductionAmount'),
      ])
      .$if(!isGroupedByDay, (eb) =>
        eb.select((qb) => [
          'Transactions.offerId',
          qb.fn('to_char', ['Transactions.createdAt', qb.val('YYYY-MM')]).as('date'),
        ]),
      )
      .$if(isGroupedByDay, (eb) =>
        eb.select((qb) => [
          qb.fn('to_char', ['Transactions.createdAt', qb.val('YYYY-MM-DD')]).as('date'),
        ]),
      )
      .$if(!lastTransactionFilterDate && range !== 'all', (b) =>
        b.where('Transactions.createdAt', '>=', filterDate),
      )
      .$if(!!lastTransactionFilterDate && range !== 'all', (b) =>
        b
          .where('Transactions.createdAt', '>=', lastTransactionFilterDate)
          .where('Transactions.createdAt', '<', filterDate),
      )
      .$if(!!client, (b) =>
        b.where((eb) =>
          eb.or([
            eb('Buyers.name', 'like', `%${client}%`),
            eb('Buyers.email', 'like', `%${client}%`),
          ]),
        ),
      )
      .$if(!!productId && offersFilter.length > 0, (b) =>
        b.where(
          'Transactions.offerId',
          'in',
          offersFilter.map((offer) => offer.id),
        ),
      )
      .$if(status !== 'all', (b) => b.where('Transactions.status', '=', status!))
      .where('GatewaySellers.sellerId', '=', ownerId)
      .where('GatewaySellers.deletedAt', 'is', null)
      .where((eb) =>
        eb.or([
          eb('AffiliateSplits.transactionId', 'is not', null),
          eb('AffiliateSplits.subscriptionId', 'is not', null),
        ]),
      )
      .where((eb) =>
        eb.or([
          eb('CoproductionSplits.transactionId', 'is not', null),
          eb('CoproductionSplits.subscriptionId', 'is not', null),
        ]),
      )
      .$if(!isGroupedByDay, (eb) =>
        eb.groupBy(['Transactions.id', 'Transactions.status', 'date', 'Transactions.offerId']),
      )
      .$if(isGroupedByDay, (eb) =>
        eb.groupBy(['Transactions.id', 'Transactions.status', 'date']).orderBy('date', 'asc'),
      )
      .execute()

    return affiliationAndCoproductionQuery.map(
      ({ status, amount, affiliationAmount, coproductionAmount, date, offerId, total }) => {
        return {
          total,
          status,
          offerId,
          date,
          amount: (
            ((isClickmaxFeeApplied ? DEFAULT_SPLIT_PERCENTAGE : 100) * Number(amount)) / 100 -
              (isAffiliateSplitApplied ? affiliationAmount : 0) -
              (isCoproductionSplitApplied ? coproductionAmount : 0) || 0
          ).toString(),
        }
      },
    )
  }

  private async getSubscriptions({
    ownerId,
    range,
    filterDate,
    lastTransactionFilterDate,
    offersFilter,
    client,
    productId,
    status,
  }: {
    ownerId: string
    range: string
    filterDate: Date
    lastTransactionFilterDate: Date | null
    offersFilter: Array<{ id: string }>
    client?: string
    productId?: string
    status?: string
  }) {
    return this.db
      .selectFrom('Subscriptions')
      .innerJoin('GatewayRecurrences', 'GatewayRecurrences.id', 'Subscriptions.gatewayRecurrenceId')
      .innerJoin('Recurrences', 'Recurrences.id', 'GatewayRecurrences.recurrenceId')
      .innerJoin('Sellers', 'Sellers.id', 'Recurrences.sellerId')
      .innerJoin('GatewayBuyers', 'Subscriptions.gatewayBuyerId', 'GatewayBuyers.id')
      .innerJoin('Buyers', 'GatewayBuyers.buyerId', 'Buyers.id')
      .leftJoin('Transactions', 'Transactions.subscriptionId', 'Subscriptions.id')
      .select(({ fn }) => [fn.countAll().$castTo<string>().as('total'), 'Subscriptions.status'])
      .$if(!lastTransactionFilterDate && range !== 'all', (b) =>
        b.where('Transactions.createdAt', '>=', filterDate),
      )
      .$if(!!lastTransactionFilterDate && range !== 'all', (b) =>
        b
          .where('Transactions.createdAt', '>=', lastTransactionFilterDate)
          .where('Transactions.createdAt', '<', filterDate),
      )
      .$if(!!client, (b) =>
        b.where((eb) =>
          eb.or([
            eb('Buyers.name', 'like', `%${client}%`),
            eb('Buyers.email', 'like', `%${client}%`),
          ]),
        ),
      )
      .$if(!!productId && offersFilter.length > 0, (b) =>
        b.where(
          'Transactions.offerId',
          'in',
          offersFilter.map((offer) => offer.id),
        ),
      )
      .$if(status !== 'all', (b) => b.where('Transactions.status', '=', status!))
      .groupBy('Subscriptions.status')
      .where('Sellers.id', '=', ownerId)
      .where('Sellers.deletedAt', 'is', null)
      .execute()
  }

  private async getTransactionsWhenOwnerIsAffiliate({
    ownerId,
    range,
    filterDate,
    lastTransactionFilterDate,
    offersFilter,
    client,
    productId,
    status,
    isGroupedByDay = false,
  }: {
    ownerId: string
    range: string
    filterDate: Date
    lastTransactionFilterDate: Date | null
    offersFilter: Array<{ id: string }>
    client?: string
    productId?: string
    status?: string
    isGroupedByDay?: boolean
  }) {
    return this.db
      .selectFrom('Transactions')
      .innerJoin('AffiliateSplits', (join) =>
        join.on((eb) =>
          eb.or([
            eb('Transactions.subscriptionId', '=', eb.ref('AffiliateSplits.subscriptionId')),
            eb('Transactions.id', '=', eb.ref('AffiliateSplits.transactionId')),
          ]),
        ),
      )
      .leftJoin('CoproductionSplits', (join) =>
        join.on((eb) =>
          eb.or([
            eb('Transactions.subscriptionId', '=', eb.ref('CoproductionSplits.subscriptionId')),
            eb('Transactions.id', '=', eb.ref('CoproductionSplits.transactionId')),
          ]),
        ),
      )
      .innerJoin('GatewaySellers', 'GatewaySellers.id', 'AffiliateSplits.gatewaySellerId')
      .innerJoin('GatewayBuyers', 'Transactions.gatewayBuyerId', 'GatewayBuyers.id')
      .innerJoin('Buyers', 'GatewayBuyers.buyerId', 'Buyers.id')
      .select((eb) => [
        eb.fn.countAll().$castTo<string>().as('total'),
        'Transactions.status',
        eb.fn.sum('AffiliateSplits.amount').$castTo<string>().as('amount'),
      ])
      .$if(!isGroupedByDay, (eb) =>
        eb.select((qb) => [
          'Transactions.offerId',
          qb.fn('to_char', ['Transactions.createdAt', qb.val('YYYY-MM')]).as('date'),
        ]),
      )
      .$if(isGroupedByDay, (eb) =>
        eb.select((qb) => [
          qb.fn('to_char', ['Transactions.createdAt', qb.val('YYYY-MM-DD')]).as('date'),
        ]),
      )
      .$if(!lastTransactionFilterDate && range !== 'all', (b) =>
        b.where('Transactions.createdAt', '>=', filterDate),
      )
      .$if(!!lastTransactionFilterDate && range !== 'all', (b) =>
        b
          .where('Transactions.createdAt', '>=', lastTransactionFilterDate)
          .where('Transactions.createdAt', '<', filterDate),
      )
      .$if(!!client, (b) =>
        b.where((eb) =>
          eb.or([
            eb('Buyers.name', 'like', `%${client}%`),
            eb('Buyers.email', 'like', `%${client}%`),
          ]),
        ),
      )
      .$if(!!productId && offersFilter.length > 0, (b) =>
        b.where(
          'Transactions.offerId',
          'in',
          offersFilter.map((offer) => offer.id),
        ),
      )
      .$if(status !== 'all', (b) => b.where('Transactions.status', '=', status!))
      .where('GatewaySellers.sellerId', '=', ownerId)
      .where('GatewaySellers.deletedAt', 'is', null)
      .where('CoproductionSplits.transactionId', 'is', null)
      .where('CoproductionSplits.subscriptionId', 'is', null)
      .$if(!isGroupedByDay, (eb) =>
        eb.groupBy(['Transactions.status', 'date', 'Transactions.offerId']),
      )
      .$if(isGroupedByDay, (eb) =>
        eb.groupBy(['Transactions.status', 'date']).orderBy('date', 'asc'),
      )
      .execute()
  }

  private async getTransactionsWhenOwnerIsCoproducer({
    ownerId,
    range,
    filterDate,
    lastTransactionFilterDate,
    offersFilter,
    client,
    productId,
    status,
    isGroupedByDay = false,
  }: {
    ownerId: string
    range: string
    filterDate: Date
    lastTransactionFilterDate: Date | null
    offersFilter: Array<{ id: string }>
    client?: string
    productId?: string
    status?: string
    isGroupedByDay?: boolean
  }) {
    return this.db
      .selectFrom('Transactions')
      .innerJoin('CoproductionSplits', (join) =>
        join.on((eb) =>
          eb.or([
            eb('Transactions.subscriptionId', '=', eb.ref('CoproductionSplits.subscriptionId')),
            eb('Transactions.id', '=', eb.ref('CoproductionSplits.transactionId')),
          ]),
        ),
      )
      .leftJoin('AffiliateSplits', (join) =>
        join.on((eb) =>
          eb.or([
            eb('Transactions.subscriptionId', '=', eb.ref('AffiliateSplits.subscriptionId')),
            eb('Transactions.id', '=', eb.ref('AffiliateSplits.transactionId')),
          ]),
        ),
      )
      .innerJoin('GatewaySellers', 'GatewaySellers.id', 'CoproductionSplits.gatewaySellerId')
      .innerJoin('GatewayBuyers', 'Transactions.gatewayBuyerId', 'GatewayBuyers.id')
      .innerJoin('Buyers', 'GatewayBuyers.buyerId', 'Buyers.id')
      .select((eb) => [
        eb.fn.countAll().$castTo<string>().as('total'),
        'Transactions.status',
        eb.fn.sum('CoproductionSplits.amount').$castTo<string>().as('amount'),
      ])
      .$if(!isGroupedByDay, (eb) =>
        eb.select((qb) => [
          'Transactions.offerId',
          qb.fn('to_char', ['Transactions.createdAt', qb.val('YYYY-MM')]).as('date'),
        ]),
      )
      .$if(isGroupedByDay, (eb) =>
        eb.select((qb) => [
          qb.fn('to_char', ['Transactions.createdAt', qb.val('YYYY-MM-DD')]).as('date'),
        ]),
      )
      .$if(!lastTransactionFilterDate && range !== 'all', (b) =>
        b.where('Transactions.createdAt', '>=', filterDate),
      )
      .$if(!!lastTransactionFilterDate && range !== 'all', (b) =>
        b
          .where('Transactions.createdAt', '>=', lastTransactionFilterDate)
          .where('Transactions.createdAt', '<', filterDate),
      )
      .$if(!!client, (b) =>
        b.where((eb) =>
          eb.or([
            eb('Buyers.name', 'like', `%${client}%`),
            eb('Buyers.email', 'like', `%${client}%`),
          ]),
        ),
      )
      .$if(!!productId && offersFilter.length > 0, (b) =>
        b.where(
          'Transactions.offerId',
          'in',
          offersFilter.map((offer) => offer.id),
        ),
      )
      .$if(status !== 'all', (b) => b.where('Transactions.status', '=', status!))
      .where('GatewaySellers.sellerId', '=', ownerId)
      .where('GatewaySellers.deletedAt', 'is', null)
      .where('AffiliateSplits.transactionId', 'is', null)
      .where('AffiliateSplits.subscriptionId', 'is', null)
      .$if(!isGroupedByDay, (eb) =>
        eb.groupBy(['Transactions.status', 'date', 'Transactions.offerId']),
      )
      .$if(isGroupedByDay, (eb) =>
        eb.groupBy(['Transactions.status', 'date']).orderBy('date', 'asc'),
      )
      .execute()
  }

  private handleTransactionsMetrics(
    transactions: {
      total: string
      status?: string
      amount: string
      offerId?: string
    }[],
    initialValues: InitialValues,
    isOld = false,
  ) {
    const previousOrCurrent = !isOld ? 'value' : 'lastValue'

    transactions.reduce((acc, transaction) => {
      const total = Number(transaction.total)
      const status = transaction.status as TransactionStatus

      acc.sales[previousOrCurrent] += total
      acc.byStatus.all[previousOrCurrent] += total
      acc.byStatus[status][previousOrCurrent] += total

      if (status === 'canceled') {
        acc.canceled[previousOrCurrent] += total
      }

      if (status === 'paid') {
        acc.earnings[previousOrCurrent] += Number(transaction.amount)
      }
      return acc
    }, initialValues)
    return initialValues
  }

  private handleSubscriptionsMetrics(
    subscriptions: { total: string; status: string }[],
    initialValues: InitialValues,
    isOld = false,
  ) {
    subscriptions.reduce((acc, subscription) => {
      const total = Number(subscription.total)

      acc.byStatus[subscription.status !== 'active' ? 'canceledSubscription' : 'active'][
        !isOld ? 'value' : 'lastValue'
      ] = total

      return acc
    }, initialValues)
    return initialValues
  }

  async getTransactionsMetrics(filters: {
    ownerId: string
    filterDate: Date
    lastTransactionFilterDate: Date
    range: string
    isClickmaxFeeApplied?: boolean
    isAffiliateSplitApplied?: boolean
    isCoproductionSplitApplied?: boolean
    status?: string
    projectId?: string
    productId?: string
    client?: string
  }) {
    const areFeesApplied = true
    const {
      ownerId,
      filterDate,
      lastTransactionFilterDate,
      range,
      isClickmaxFeeApplied = areFeesApplied,
      isAffiliateSplitApplied = areFeesApplied,
      isCoproductionSplitApplied = areFeesApplied,
      client,
      productId,
      status = 'all',
    } = filters

    const offersFilter = productId
      ? await this.productsDb
          .selectFrom('Offers')
          .select('id')
          .where('Offers.productId', '=', productId)
          .execute()
      : []

    const params = {
      ownerId,
      range,
      filterDate,
      lastTransactionFilterDate: null,
      offersFilter,
      client,
      productId,
      status,
      isClickmaxFeeApplied,
      isAffiliateSplitApplied,
      isCoproductionSplitApplied,
    }

    const oldParams = {
      ownerId,
      range,
      filterDate,
      lastTransactionFilterDate,
      offersFilter,
      client,
      productId,
      status,
      isClickmaxFeeApplied,
      isAffiliateSplitApplied,
      isCoproductionSplitApplied,
    }

    const [
      transactions,
      oldTransactions,
      affiliatesTransactions,
      oldAffiliatesTransactions,
      coproducersTransactions,
      oldCoproducersTransactions,
      affiliatesAndCoproducersTransactions,
      oldAffiliatesAndCoproducersTransactions,
      subscriptions,
      oldSubscriptions,
      ownerAffiliations,
      oldOwnerAffiliations,
      ownerCoproductions,
      oldOwnerCoproductions,
    ] = await Promise.all([
      this.getOwnerExclusiveTransactions(params),
      this.getOwnerExclusiveTransactions(oldParams),
      this.getAffiliatesTransactions(params),
      this.getAffiliatesTransactions(oldParams),
      this.getCoproducersTransactions(params),
      this.getCoproducersTransactions(oldParams),
      this.getTransactionsWithAffiliatesAndCoproducers(params),
      this.getTransactionsWithAffiliatesAndCoproducers(oldParams),
      this.getSubscriptions(params),
      this.getSubscriptions(oldParams),
      this.getTransactionsWhenOwnerIsAffiliate(params),
      this.getTransactionsWhenOwnerIsAffiliate(oldParams),
      this.getTransactionsWhenOwnerIsCoproducer(params),
      this.getTransactionsWhenOwnerIsCoproducer(oldParams),
    ])

    this.logger.debug(
      {
        ownerId,
        transactions,
        oldTransactions,
        affiliatesTransactions,
        oldAffiliatesTransactions,
        coproducersTransactions,
        oldCoproducersTransactions,
        affiliatesAndCoproducersTransactions,
        oldAffiliatesAndCoproducersTransactions,
        subscriptions,
        oldSubscriptions,
        ownerAffiliations,
        oldOwnerAffiliations,
        ownerCoproductions,
        oldOwnerCoproductions,
      },
      'getTransactionsMetrics',
    )

    const initialValues: InitialValues = {
      sales: {
        value: 0,
        percentage: 0,
        difference: 0,
        lastValue: 0,
      },
      canceled: {
        value: 0,
        percentage: 0,
        difference: 0,
        lastValue: 0,
      },
      earnings: {
        value: 0,
        percentage: 0,
        difference: 0,
        lastValue: 0,
      },
      byStatus: {
        all: {
          value: 0,
          percentage: 0,
          difference: 0,
          lastValue: 0,
        },
        active: {
          value: 0,
          percentage: 0,
          difference: 0,
          lastValue: 0,
        },
        canceledSubscription: {
          value: 0,
          percentage: 0,
          difference: 0,
          lastValue: 0,
        },
        paid: {
          value: 0,
          percentage: 0,
          difference: 0,
          lastValue: 0,
        },
        pending: {
          value: 0,
          percentage: 0,
          difference: 0,
          lastValue: 0,
        },
        chargedBack: {
          value: 0,
          percentage: 0,
          difference: 0,
          lastValue: 0,
        },
        canceled: {
          value: 0,
          percentage: 0,
          difference: 0,
          lastValue: 0,
        },
        refunded: {
          value: 0,
          percentage: 0,
          difference: 0,
          lastValue: 0,
        },
        dispute: {
          value: 0,
          percentage: 0,
          difference: 0,
          lastValue: 0,
        },
        failed: {
          value: 0,
          percentage: 0,
          difference: 0,
          lastValue: 0,
        },
      },
    }

    // Subscriptions
    this.handleSubscriptionsMetrics(subscriptions, initialValues)
    this.handleSubscriptionsMetrics(oldSubscriptions, initialValues, true)
    this.logger.debug({ ownerId, initialValues }, 'getTransactionsMetrics')

    // Owner Exclusive Transactions
    this.handleTransactionsMetrics(transactions, initialValues)
    this.handleTransactionsMetrics(oldTransactions, initialValues, true)
    this.logger.debug({ ownerId, initialValues }, 'getTransactionsMetrics')

    // Owner Affiliations - When owner is affiliate
    this.handleTransactionsMetrics(ownerAffiliations, initialValues)
    this.handleTransactionsMetrics(oldOwnerAffiliations, initialValues, true)
    this.logger.debug({ ownerId, initialValues }, 'getTransactionsMetrics')

    // Owner Coproductions - When owner is coproducer
    this.handleTransactionsMetrics(ownerCoproductions, initialValues)
    this.handleTransactionsMetrics(oldOwnerCoproductions, initialValues, true)
    this.logger.debug({ ownerId, initialValues }, 'getTransactionsMetrics')

    // Affiliates Transactions
    this.handleTransactionsMetrics(affiliatesTransactions, initialValues)
    this.handleTransactionsMetrics(oldAffiliatesTransactions, initialValues, true)
    this.logger.debug({ ownerId, initialValues }, 'getTransactionsMetrics')

    // Coproducers Transactions
    this.handleTransactionsMetrics(coproducersTransactions, initialValues)
    this.handleTransactionsMetrics(oldCoproducersTransactions, initialValues, true)
    this.logger.debug({ ownerId, initialValues }, 'getTransactionsMetrics')

    // Affiliates and Coproducers Transactions - when transaction has both
    this.handleTransactionsMetrics(affiliatesAndCoproducersTransactions, initialValues)
    this.handleTransactionsMetrics(oldAffiliatesAndCoproducersTransactions, initialValues, true)
    this.logger.debug({ ownerId, initialValues }, 'getTransactionsMetrics')

    return this.handlePercentages(initialValues)
  }

  async getTransactionsMetricsApp(filters: {
    ownerId: string
    filterDate: Date
    lastTransactionFilterDate: Date
    range: string
    isClickmaxFeeApplied?: boolean
    isAffiliateSplitApplied?: boolean
    isCoproductionSplitApplied?: boolean
    status?: string
  }) {
    const areFeesApplied = true

    const {
      ownerId,
      filterDate,
      lastTransactionFilterDate,
      range,
      isClickmaxFeeApplied = areFeesApplied,
      isAffiliateSplitApplied = areFeesApplied,
      isCoproductionSplitApplied = areFeesApplied,
      status,
    } = filters

    const params = {
      ownerId,
      range,
      filterDate,
      lastTransactionFilterDate: null,
      offersFilter: [],
      status,
      isClickmaxFeeApplied,
      isAffiliateSplitApplied,
      isCoproductionSplitApplied,
      isGroupedByDay: true,
    }

    const oldParams = {
      ownerId,
      range,
      filterDate,
      lastTransactionFilterDate,
      offersFilter: [],
      status,
      isClickmaxFeeApplied,
      isAffiliateSplitApplied,
      isCoproductionSplitApplied,
      isGroupedByDay: true,
    }

    const [
      transactions,
      oldTransactions,
      affiliatesTransactions,
      oldAffiliatesTransactions,
      coproducersTransactions,
      oldCoproducersTransactions,
      affiliatesAndCoproducersTransactions,
      oldAffiliatesAndCoproducersTransactions,
      subscriptions,
      oldSubscriptions,
      ownerAffiliations,
      oldOwnerAffiliations,
      ownerCoproductions,
      oldOwnerCoproductions,
    ] = await Promise.all([
      this.getOwnerExclusiveTransactions(params),
      this.getOwnerExclusiveTransactions(oldParams),
      this.getAffiliatesTransactions(params),
      this.getAffiliatesTransactions(oldParams),
      this.getCoproducersTransactions(params),
      this.getCoproducersTransactions(oldParams),
      this.getTransactionsWithAffiliatesAndCoproducers(params),
      this.getTransactionsWithAffiliatesAndCoproducers(oldParams),
      this.getSubscriptions(params),
      this.getSubscriptions(oldParams),
      this.getTransactionsWhenOwnerIsAffiliate(params),
      this.getTransactionsWhenOwnerIsAffiliate(oldParams),
      this.getTransactionsWhenOwnerIsCoproducer(params),
      this.getTransactionsWhenOwnerIsCoproducer(oldParams),
    ])

    const mergedTransactions = this.mergeTransactions(filterDate, [
      ...transactions,
      ...affiliatesTransactions,
      ...coproducersTransactions,
      ...affiliatesAndCoproducersTransactions,
      ...ownerAffiliations,
      ...ownerCoproductions,
    ])

    const initialValues: InitialValues = {
      sales: {
        value: 0,
        percentage: 0,
        difference: 0,
        lastValue: 0,
      },
      canceled: {
        value: 0,
        percentage: 0,
        difference: 0,
        lastValue: 0,
      },
      earnings: {
        value: 0,
        percentage: 0,
        difference: 0,
        lastValue: 0,
      },
      byStatus: {
        all: {
          value: 0,
          percentage: 0,
          difference: 0,
          lastValue: 0,
        },
        active: {
          value: 0,
          percentage: 0,
          difference: 0,
          lastValue: 0,
        },
        canceledSubscription: {
          value: 0,
          percentage: 0,
          difference: 0,
          lastValue: 0,
        },
        paid: {
          value: 0,
          percentage: 0,
          difference: 0,
          lastValue: 0,
        },
        pending: {
          value: 0,
          percentage: 0,
          difference: 0,
          lastValue: 0,
        },
        chargedBack: {
          value: 0,
          percentage: 0,
          difference: 0,
          lastValue: 0,
        },
        canceled: {
          value: 0,
          percentage: 0,
          difference: 0,
          lastValue: 0,
        },
        refunded: {
          value: 0,
          percentage: 0,
          difference: 0,
          lastValue: 0,
        },
        dispute: {
          value: 0,
          percentage: 0,
          difference: 0,
          lastValue: 0,
        },
        failed: {
          value: 0,
          percentage: 0,
          difference: 0,
          lastValue: 0,
        },
      },
    }

    // Subscriptions
    this.handleSubscriptionsMetrics(subscriptions, initialValues)
    this.handleSubscriptionsMetrics(oldSubscriptions, initialValues, true)
    this.logger.debug({ ownerId, initialValues }, 'getTransactionsMetrics')

    // Owner Exclusive Transactions
    this.handleTransactionsMetrics(transactions, initialValues)
    this.handleTransactionsMetrics(oldTransactions, initialValues, true)
    this.logger.debug({ ownerId, initialValues }, 'getTransactionsMetrics')

    // Owner Affiliations - When owner is affiliate
    this.handleTransactionsMetrics(ownerAffiliations, initialValues)
    this.handleTransactionsMetrics(oldOwnerAffiliations, initialValues, true)
    this.logger.debug({ ownerId, initialValues }, 'getTransactionsMetrics')

    // Owner Coproductions - When owner is coproducer
    this.handleTransactionsMetrics(ownerCoproductions, initialValues)
    this.handleTransactionsMetrics(oldOwnerCoproductions, initialValues, true)
    this.logger.debug({ ownerId, initialValues }, 'getTransactionsMetrics')

    // Affiliates Transactions
    this.handleTransactionsMetrics(affiliatesTransactions, initialValues)
    this.handleTransactionsMetrics(oldAffiliatesTransactions, initialValues, true)
    this.logger.debug({ ownerId, initialValues }, 'getTransactionsMetrics')

    // Coproducers Transactions
    this.handleTransactionsMetrics(coproducersTransactions, initialValues)
    this.handleTransactionsMetrics(oldCoproducersTransactions, initialValues, true)
    this.logger.debug({ ownerId, initialValues }, 'getTransactionsMetrics')

    // Affiliates and Coproducers Transactions - when transaction has both
    this.handleTransactionsMetrics(affiliatesAndCoproducersTransactions, initialValues)
    this.handleTransactionsMetrics(oldAffiliatesAndCoproducersTransactions, initialValues, true)
    this.logger.debug({ ownerId, initialValues }, 'getTransactionsMetrics')

    return {
      chart: mergedTransactions,
      globalInfo: this.handleDifferences(initialValues),
    }
  }

  private mergeTransactions(
    filterDate: Date,
    transactions: {
      status: string
      total: string
      amount: string
      offerId?: string | undefined
      date?: unknown
    }[],
  ) {
    const dateList = generateDateList(filterDate)
    const mergedTransactions = dateList.map(({ day, date }) => {
      const transactionsByDate = transactions.filter((transaction) => transaction.date === date)
      const [year, month, _day] = date.split('-')
      return {
        day,
        date: `${_day}-${month}-${year}`,
        quantity: transactionsByDate.reduce((acc, curr) => acc + Number(curr.total), 0) || 0,
        earnings:
          transactionsByDate.reduce(
            (acc, curr) => acc + (curr.status === 'paid' ? Number(curr.amount) : 0),
            0,
          ) || 0,
      }
    })

    return mergedTransactions
  }

  private handlePercentages(initialValues: InitialValues) {
    const calculatePercentage = (value: number, lastValue: number) => {
      if (lastValue === 0) {
        if (value === 0) return 0
        if (value > 0) return 100
      }
      return ((value - lastValue) / lastValue) * 100
    }
    const { sales, canceled, earnings } = initialValues
    const {
      all,
      active,
      canceled: canceledStatus,
      canceledSubscription,
      chargedBack,
      dispute,
      failed,
      paid,
      pending,
      refunded,
    } = initialValues.byStatus

    initialValues.sales = {
      ...sales,
      percentage: calculatePercentage(sales.value, sales.lastValue),
    }
    initialValues.canceled = {
      ...canceled,
      percentage: calculatePercentage(canceled.value, canceled.lastValue),
    }
    initialValues.earnings = {
      ...earnings,
      percentage: calculatePercentage(earnings.value, earnings.lastValue),
    }
    initialValues.byStatus = {
      all: {
        ...all,
        percentage: calculatePercentage(all.value, all.lastValue),
      },
      active: {
        ...active,
        percentage: calculatePercentage(active.value, active.lastValue),
      },
      canceled: {
        ...canceledStatus,
        percentage: calculatePercentage(canceledStatus.value, canceledStatus.lastValue),
      },
      canceledSubscription: {
        ...canceledSubscription,
        percentage: calculatePercentage(canceledSubscription.value, canceledSubscription.lastValue),
      },
      chargedBack: {
        ...chargedBack,
        percentage: calculatePercentage(chargedBack.value, chargedBack.lastValue),
      },
      dispute: {
        ...dispute,
        percentage: calculatePercentage(dispute.value, dispute.lastValue),
      },
      failed: {
        ...failed,
        percentage: calculatePercentage(failed.value, failed.lastValue),
      },
      paid: {
        ...paid,
        percentage: calculatePercentage(paid.value, paid.lastValue),
      },
      pending: {
        ...pending,
        percentage: calculatePercentage(pending.value, pending.lastValue),
      },
      refunded: {
        ...refunded,
        percentage: calculatePercentage(refunded.value, refunded.lastValue),
      },
    }
    return initialValues
  }

  private handleDifferences(initialValues: InitialValues) {
    const { sales, earnings } = initialValues
    const {
      all,
      active,
      canceled: canceledStatus,
      canceledSubscription,
      chargedBack,
      dispute,
      failed,
      paid,
      pending,
      refunded,
    } = initialValues.byStatus

    const mergedMetrics: AppInitialValues = {
      quantity: null,
      earnings: null,
      byStatus: {
        all: null,
        active: null,
        canceled: null,
        canceledSubscription: null,
        chargedBack: null,
        dispute: null,
        failed: null,
        paid: null,
        pending: null,
        refunded: null,
      },
    }

    mergedMetrics.quantity = {
      value: sales.value,
      difference: sales.value - sales.lastValue,
    }
    mergedMetrics.earnings = {
      value: earnings.value,
      difference: earnings.value - earnings.lastValue,
    }
    mergedMetrics.byStatus = {
      all: {
        value: all.value,
        difference: all.value - all.lastValue,
      },
      active: {
        value: active.value,
        difference: active.value - active.lastValue,
      },
      canceled: {
        value: canceledStatus.value,
        difference: canceledStatus.value - canceledStatus.lastValue,
      },
      canceledSubscription: {
        value: canceledSubscription.value,
        difference: canceledSubscription.value - canceledSubscription.lastValue,
      },
      chargedBack: {
        value: chargedBack.value,
        difference: chargedBack.value - chargedBack.lastValue,
      },
      dispute: {
        value: dispute.value,
        difference: dispute.value - dispute.lastValue,
      },
      failed: {
        value: failed.value,
        difference: failed.value - failed.lastValue,
      },
      paid: {
        value: paid.value,
        difference: paid.value - paid.lastValue,
      },
      pending: {
        value: pending.value,
        difference: pending.value - pending.lastValue,
      },
      refunded: {
        value: refunded.value,
        difference: refunded.value - refunded.lastValue,
      },
    }
    return mergedMetrics
  }

  async getTransactionDetailsById(transactionId: string) {
    type Status =
      | 'pending'
      | 'paid'
      | 'canceled'
      | 'refunded'
      | 'chargedBack'
      | 'dispute'
      | 'failed'
    const transaction = await this.db
      .selectFrom('Transactions')
      .innerJoin('GatewayBuyers', 'Transactions.gatewayBuyerId', 'GatewayBuyers.id')
      .innerJoin('Buyers', 'GatewayBuyers.buyerId', 'Buyers.id')
      .innerJoin('GatewaySellers', 'Transactions.gatewaySellerId', 'GatewaySellers.id')
      .innerJoin('Sellers', 'GatewaySellers.sellerId', 'Sellers.id')
      .select([
        'Transactions.status',
        'Transactions.amount',
        'Transactions.type',
        'Transactions.details',
        'Transactions.offerId',
        'Buyers.email as buyerEmail',
        'Sellers.statementDescriptor',
        'Sellers.email as sellerEmail',
        'Transactions.createdAt',
      ])
      .where('Transactions.id', '=', transactionId)
      .where('Sellers.deletedAt', 'is', null)
      .where('GatewaySellers.deletedAt', 'is', null)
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
      .where('id', '=', transaction.offerId)
      .executeTakeFirstOrThrow()

    const data = {
      status: transaction.status as Status,
      amount: transaction.amount,
      buyerEmail: transaction.buyerEmail,
      sellerName: transaction.statementDescriptor,
      sellerEmail: offer.supportEmail || transaction.sellerEmail,
      createdAt: transaction.createdAt,
      product: offer.name,
      thumbnailImage: this.s3.projects.getUrl([offer.ownerId, 'offers', offer.id, 'thumbnail']),
      coverImage: offer.checkoutImages.cover.title
        ? this.s3.projects.getUrl([offer.ownerId, 'offers', offer.id, 'checkout', 'cover'])
        : undefined,
    }

    if (transaction.type === 'pix') {
      return {
        ...data,
        type: transaction.type,
        qrcodeUrl: transaction.details!.qrcodeUrl as string,
        code: transaction.details!.code as string,
      }
    }

    if (transaction.type === 'boleto') {
      return {
        ...data,
        type: transaction.type,
        boletoUrl: transaction.details!.boletoUrl as string,
        barcode: transaction.details!.barcode as string,
      }
    }

    return {
      ...data,
      type: transaction.type,
    }
  }

  async getTransactionDetailsByBuyerId(buyerId: string) {
    return await this.db
      .selectFrom('Transactions')
      .innerJoin('GatewayBuyers', 'Transactions.gatewayBuyerId', 'GatewayBuyers.id')
      .leftJoin('GatewayBuyerCards', 'GatewayBuyerCards.id', 'Transactions.gatewayBuyerCardId')
      .select([
        'Transactions.id',
        'Transactions.offerId',
        'Transactions.amount',
        'Transactions.createdAt',
        'GatewayBuyerCards.id as cardId',
        'GatewayBuyerCards.brand as cardBrand',
        'GatewayBuyerCards.lastDigits as cardLastDigits',
      ])
      .where('GatewayBuyers.buyerId', '=', buyerId)
      .where('Transactions.status', '=', 'paid')
      .where('Transactions.subscriptionId', 'is', null)
      .orderBy('Transactions.createdAt', 'desc')
      .execute()
  }

  private calculateTotalDebt(transactions: { amount: number }[]): number {
    return transactions.reduce((acc, { amount }) => acc + amount, 0)
  }

  async listUserTransactions(userId: string) {
    const transactions = await this.db
      .selectFrom('Transactions')
      .innerJoin('GatewayBuyers', 'Transactions.gatewayBuyerId', 'GatewayBuyers.id')
      .innerJoin('Gateways', 'GatewayBuyers.gatewayId', 'Gateways.id')
      .select((eb) => [
        'Transactions.id',
        'Transactions.status',
        'Transactions.createdAt',
        'Transactions.externalId',
        'Transactions.amount',
        'Transactions.offerId',
        'Transactions.externalId',
        'Transactions.type',
        eb
          .selectFrom('Transactions as T2')
          .innerJoin('GatewayBuyers as GB2', 'T2.gatewayBuyerId', 'GB2.id')
          .select((subEb) => [subEb.fn.sum('T2.amount').$castTo<number>().as('totalDebt')])
          .where('GB2.buyerId', '=', userId)
          .where('T2.status', '!=', 'paid')
          .as('totalDebt'),
      ])
      .where('GatewayBuyers.buyerId', '=', userId)
      .where('Gateways.name', '=', 'iopay')
      .orderBy('Transactions.createdAt', 'desc')
      .execute()

    const offersIds = transactions.map((transaction) => transaction.offerId).filter(Boolean)
    const offers =
      offersIds.length > 0
        ? await this.productsDb
            .selectFrom('Offers')
            .innerJoin('Products', 'Offers.productId', 'Products.id')
            .select((eb) => [
              'Offers.id',
              'Offers.name',
              'Offers.ownerId',
              eb
                .ref('Offers.additionalInfo')
                .$castTo<{
                  plan?: { type?: string; priority?: number }
                }>()
                .as('additionalInfo'),
            ])
            .where('Offers.id', 'in', offersIds)
            .where('Offers.status', '!=', 'blocked')
            .execute()
        : []

    const planOffers = offers.filter((offer) => offer.additionalInfo?.plan?.type === 'plan')
    const nonPlanOffers = offers.filter((offer) => offer?.additionalInfo?.plan?.type === 'addon')

    const selectedPlanOffer = getPriorityOffer(planOffers, transactions)

    const selectedOffers = [...nonPlanOffers, ...(selectedPlanOffer ? [selectedPlanOffer] : [])]

    const selectedOfferIds = new Set(selectedOffers.map((offer) => offer.id))
    const filteredTransactions = transactions.filter((transaction) =>
      selectedOfferIds.has(transaction.offerId),
    )

    const transactionsWithOffers = filteredTransactions.map(
      ({ externalId, offerId, status, amount, type, createdAt }) => {
        const offer = selectedOffers.find(({ id }) => id === offerId)
        return {
          externalId,
          createdAt,
          planName: offer?.name ?? '',
          amount,
          type,
          status,
        }
      },
    )

    return {
      transactions: transactionsWithOffers,
      totalDebt: transactions[0]?.totalDebt || 0,
    }
  }

  async getUserTransactionsDebt(userId: string) {
    const transactions = await this.db
      .selectFrom('Transactions')
      .innerJoin('GatewayBuyers', 'Transactions.gatewayBuyerId', 'GatewayBuyers.id')
      .innerJoin('Gateways', 'GatewayBuyers.gatewayId', 'Gateways.id')
      .select([
        'Transactions.id',
        'Transactions.status',
        'Transactions.createdAt',
        'Transactions.externalId',
        'Transactions.amount',
        'Transactions.offerId',
        'Transactions.externalId',
        'Transactions.type',
        'Transactions.transactionsIds',
      ])
      .where('GatewayBuyers.buyerId', '=', userId)
      .where('Gateways.name', '=', 'iopay')
      .orderBy('Transactions.createdAt', 'desc')
      .execute()

    const offersIds = transactions.map((transaction) => transaction.offerId).filter(Boolean)
    const offers =
      offersIds.length > 0
        ? await this.productsDb
            .selectFrom('Offers')
            .innerJoin('Products', 'Offers.productId', 'Products.id')
            .select((eb) => [
              'Offers.id',
              'Offers.name',
              'Offers.ownerId',
              eb
                .ref('Offers.additionalInfo')
                .$castTo<{
                  plan?: { type?: string; priority?: number }
                }>()
                .as('additionalInfo'),
            ])
            .where('Offers.id', 'in', offersIds)
            .where('Offers.status', '!=', 'blocked')
            .execute()
        : []

    const planOffers = offers.filter((offer) => offer.additionalInfo?.plan?.type === 'plan')
    const nonPlanOffers = offers.filter((offer) => offer?.additionalInfo?.plan?.type === 'addon')

    const selectedPlanOffer = getPriorityOffer(planOffers, transactions)

    const selectedOffers = [...nonPlanOffers, ...(selectedPlanOffer ? [selectedPlanOffer] : [])]

    const selectedOfferIds = new Set(selectedOffers.map((offer) => offer.id))
    const filteredTransactions = transactions.filter(
      (transaction) =>
        transaction.transactionsIds.length === 0 && selectedOfferIds.has(transaction.offerId),
    )

    const transactionsWithOffers = filteredTransactions.map(
      ({ id, externalId, offerId, status, amount, type, createdAt }) => {
        const offer = selectedOffers.find(({ id }) => id === offerId)
        return {
          id,
          externalId,
          createdAt,
          planName: offer?.name ?? '',
          amount,
          type,
          status,
        }
      },
    )

    const paidTransactionsIds = transactions
      .filter((t) => t.status === 'paid')
      .flatMap((t) => t.transactionsIds)

    const notPaidTransactions = transactionsWithOffers.filter(
      ({ id, status }) => status !== 'paid' && !paidTransactionsIds.includes(id),
    )

    const totalDebt = this.calculateTotalDebt(notPaidTransactions)

    return {
      transactionsIds: notPaidTransactions.map(({ id }) => id),
      totalDebt,
    }
  }

  async *generateTransactionsMySalesCsv(ownerId: string, filters: DashboardMySalesExportCsv) {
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
      'ofertaRecorrente',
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
      /// Necessário? CAP de 1000 * 100 = 100.000 resultados
      limitOfPages: 1000,
    }

    while (state.hasNextPage) {
      const sales = await this.getTransactionsMySales(ownerId, {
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
          sale.buyer.address?.street,
          sale.buyer.address?.number,
          sale.buyer.address?.neighborhood,
          sale.buyer.address?.zipCode,
          sale.buyer.address?.complement,
          sale.buyer.address?.referencePoint,
        ]
          .filter((hasValue) => !!hasValue)
          .join(' ')

        const row = [
          csvCell(sale.code),
          csvCell(sale.offer),
          csvCell(sale.buyer.name),
          csvCell(sale.buyer.email),
          csvCell(sale.buyer.telephone),
          csvCell(sale.buyer.document),
          csvCell(sale.buyer.address?.city),
          csvCell(sale.buyer.address?.state),
          csvCell(sale.buyer.address?.country),
          csvCell(address),
          csvCell(sale.createdAt.toISOString()),
          csvCell(sale.offerTypeIsRecurrent),
          csvCell(sale.saleValue),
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

      if (state.page >= state.limitOfPages) {
        state.hasNextPage = false
      }

      state.page++
    }
  }

  async getTransactionsMySales(ownerId: string, filters: DashboardMySalesQuerystring) {
    const { limit, offset } = paginateToLimitOffset({
      page: filters.page,
      perPage: filters.perPage,
    })

    const {
      transactionId,
      transactionShortenId,
      numberOfPurchases,
      averageTicket,
      lifeTimeValue,
      valueOfLastPurchase,
      productName,
      subscriptionStatus,
      contactStatus,
      subscriptionPlan,
      contactName,
      contactEmail,
      transactionPeriod,
      lastBuyPeriod,
      subscriptionCreatedPeriod,
      contactDocument,
      contactTags,
      column,
      order,
      transactionStatus: status,
      utmSource,
      utmMedium,
      utmCampaign,
      utmContent,
      utmTerm,

      offerIds: offerIdsFilter,
      currency,
      productIds,
      projectIds,
      transactionRecurrence,
      transactionType,

      transactionPaidPeriod,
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
      transactionsWithSubscriptionStatus?: ReturnType<
        typeof PaymentsQueries.getSubscriptionsByStatus
      >
      transactionsWithSubscriptionPlan?: ReturnType<
        typeof PaymentsQueries.getTransactionsBySubscriptionPlan
      >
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
          {
            min: numberOfPurchases?.min ?? 0,
            max: numberOfPurchases?.max ?? 0,
          },
        )
      }

      if (valueOfLastPurchase?.min || valueOfLastPurchase?.max) {
        subqueries.buyersWithValueOfLastPurchase = PaymentsQueries.getBuyersWithValueOfLastPurchase(
          this.db,
          ownerId,
          {
            min: valueOfLastPurchase?.min ?? 0,
            max: valueOfLastPurchase?.max ?? 0,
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

      if (subscriptionStatus) {
        subqueries.transactionsWithSubscriptionStatus = PaymentsQueries.getSubscriptionsByStatus(
          this.db,
          ownerId,
          subscriptionStatus,
        )
      }

      if (subscriptionPlan?.length) {
        subqueries.transactionsWithSubscriptionPlan =
          PaymentsQueries.getTransactionsBySubscriptionPlan(this.db, ownerId, subscriptionPlan)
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

      return subqueries
    }

    const subqueries = createSubqueries()

    const [
      offerIdsByName,
      offerIdsByProductId,
      offerIdsByProjectId,
      offerIdsByCurrency,
      leadsByStatus,
      leadsWithContactTags,
    ] = await Promise.all([
      productName ? ProductsQueries.getOfferIdsByName(this.productsDb, ownerId, productName) : null,
      productIds?.length
        ? this.productsDb
            .selectFrom('Offers')
            .select(['id'])
            .where('Offers.productId', 'in', productIds)
            .execute()
        : null,

      projectIds?.length
        ? this.productsDb
            .selectFrom('Offers')
            .leftJoin('Products', 'Products.id', 'Offers.productId')
            .select(['Offers.id'])
            .where('Products.projectId', 'in', projectIds)
            .execute()
        : null,

      currency
        ? this.productsDb
            .selectFrom('Offers')
            .select(['Offers.id'])
            .where('currency', 'in', currency)
            .execute()
        : null,

      contactStatus
        ? this.crmDb
            .selectFrom('Leads')
            .select(['id'])
            .where('status', '=', contactStatus)
            .where('ownerId', '=', ownerId)
            .execute()
        : null,

      contactTags?.length
        ? this.crmDb
            .selectFrom('AppliedTags')
            .innerJoin('Leads', 'AppliedTags.leadId', 'Leads.id')
            .select(['leadId as id'])
            .where('tagId', 'in', contactTags)
            .where('Leads.ownerId', '=', ownerId)
            .execute()
        : null,
    ])

    const buildTransactionsQuery = this.db
      .selectFrom('GatewaySellers')
      .innerJoin('Transactions', 'Transactions.gatewaySellerId', 'GatewaySellers.id')
      .innerJoin('GatewayBuyers', 'Transactions.gatewayBuyerId', 'GatewayBuyers.id')
      .innerJoin('Buyers', 'GatewayBuyers.buyerId', 'Buyers.id')
      .innerJoin('Gateways', 'Gateways.id', 'GatewayBuyers.gatewayId')
      .leftJoin('Trackings', 'Trackings.id', 'Transactions.trackingId')
      .where('GatewaySellers.sellerId', '=', ownerId)
      .where('GatewaySellers.deletedAt', 'is', null)
      .$if(!!transactionId, (b) => b.where('Transactions.id', '=', transactionId!))
      .$if(!!transactionShortenId, (b) =>
        b.where('Transactions.id', '=', fromShortenToUUID(transactionShortenId!)),
      )
      .$if(!transactionId && !!subqueries.buyersWithLastPurchase, (q) =>
        q.innerJoin(
          subqueries.buyersWithLastPurchase!.as('BuyersWithLastPurchase'),
          'BuyersWithLastPurchase.buyerId',
          'Buyers.id',
        ),
      )
      .$if(!transactionId && !!subqueries.buyersWithNumberOfPurchases, (q) =>
        q.innerJoin(
          subqueries.buyersWithNumberOfPurchases!.as('BuyersWithNumberOfPurchases'),
          'BuyersWithNumberOfPurchases.buyerId',
          'Buyers.id',
        ),
      )
      .$if(!transactionId && !!subqueries.buyersWithValueOfLastPurchase, (q) =>
        q.innerJoin(
          subqueries.buyersWithValueOfLastPurchase!.as('BuyersWithValueOfLastPurchase'),
          'BuyersWithValueOfLastPurchase.buyerId',
          'Buyers.id',
        ),
      )
      .$if(!transactionId && !!subqueries.buyersWithAverageTicket, (q) =>
        q.innerJoin(
          subqueries.buyersWithAverageTicket!.as('BuyersWithAverageTicket'),
          'BuyersWithAverageTicket.buyerId',
          'Buyers.id',
        ),
      )
      .$if(!transactionId && !!subqueries.buyersWithLifetimeValue, (q) =>
        q.innerJoin(
          subqueries.buyersWithLifetimeValue!.as('BuyersWithLifetimeValue'),
          'BuyersWithLifetimeValue.buyerId',
          'Buyers.id',
        ),
      )
      .$if(!transactionId && !!subqueries.transactionsWithSubscriptionStatus, (q) =>
        q.innerJoin(
          subqueries.transactionsWithSubscriptionStatus!.as('TransactionsBySubscriptionStatus'),
          'TransactionsBySubscriptionStatus.subscriptionId',
          'Transactions.subscriptionId',
        ),
      )
      .$if(!transactionId && !!subqueries.transactionsWithSubscriptionPlan, (q) =>
        q.innerJoin(
          subqueries.transactionsWithSubscriptionPlan!.as('TransactionsBySubscriptionPlan'),
          'TransactionsBySubscriptionPlan.transactionId',
          'Transactions.id',
        ),
      )
      .$if(!transactionId && !!subqueries.transactionsWithPaidPeriod, (q) =>
        q.innerJoin(
          subqueries.transactionsWithPaidPeriod!.as('TransactionsByPaidPeriod'),
          'TransactionsByPaidPeriod.transactionId',
          'Transactions.id',
        ),
      )
      .$if(!transactionId && !!productName, (b) =>
        b.where('Transactions.offerId', 'in', offerIdsByName?.map((o) => o.id) || null),
      )
      .$if(!transactionId && !!contactStatus, (b) =>
        b.where('Buyers.leadId', 'in', leadsByStatus?.map((lead) => lead.id) || null),
      )
      .$if(!transactionId && !!contactName, (b) =>
        b.where('Buyers.name', 'ilike', `%${contactName}%`),
      )
      .$if(!transactionId && !!contactEmail, (b) =>
        b.where('Buyers.email', 'ilike', `%${contactEmail}%`),
      )
      .$if(!transactionId && !!contactDocument, (b) =>
        b.where('Buyers.document', 'ilike', `%${contactDocument}%`),
      )
      .$if(!transactionId && !!contactTags, (b) =>
        b.where('Buyers.leadId', 'in', leadsWithContactTags?.map((lead) => lead.id) || null),
      )
      .$if(!!transactionPeriod?.from, (b) =>
        b.where('Transactions.createdAt', '>=', transactionPeriod?.from!),
      )

      .$if(!!transactionPeriod?.to, (b) =>
        b.where('Transactions.createdAt', '<=', transactionPeriod?.to!),
      )

      .$if(!!status?.length, (b) => b.where('Transactions.status', 'in', status!))
      .$if(!!subscriptionCreatedPeriod?.from, (b) =>
        b
          .innerJoin('Subscriptions', 'Subscriptions.id', 'Transactions.subscriptionId')
          .where('Subscriptions.createdAt', '>=', subscriptionCreatedPeriod?.from!),
      )
      .$if(!!subscriptionCreatedPeriod?.to, (b) =>
        b
          .innerJoin('Subscriptions', 'Subscriptions.id', 'Transactions.subscriptionId')
          .where('Subscriptions.createdAt', '<=', subscriptionCreatedPeriod?.to!),
      )
      .$if(!!utmSource || !!utmMedium || !!utmCampaign || !!utmContent || !!utmTerm, (b) =>
        b
          .$if(!!utmSource?.length, (b) => b.where('Trackings.utmSource', 'in', utmSource!))
          .$if(!!utmMedium?.length, (b) => b.where('Trackings.utmMedium', 'in', utmMedium!))
          .$if(!!utmCampaign?.length, (b) => b.where('Trackings.utmCampaign', 'in', utmCampaign!))
          .$if(!!utmContent?.length, (b) => b.where('Trackings.utmContent', 'in', utmContent!))
          .$if(!!utmTerm?.length, (b) => b.where('Trackings.utmTerm', 'in', utmTerm!)),
      )

      .$if(!!offerIdsFilter, (b) => b.where('Transactions.offerId', 'in', offerIdsFilter!))
      .$if(!!productIds?.length, (b) =>
        b.where('Transactions.offerId', 'in', offerIdsByProductId?.map((o) => o.id)!),
      )
      .$if(!!projectIds?.length, (b) =>
        b.where('Transactions.offerId', 'in', offerIdsByProjectId?.map((o) => o.id)!),
      )
      .$if(!!currency?.length, (b) =>
        b.where('Transactions.offerId', 'in', offerIdsByCurrency?.map((o) => o.id)!),
      )
      .$if(!!transactionType, (b) => b.where('Transactions.type', 'in', transactionType!))

      // --------------- TIPO DE COMPRA --------------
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

    const transactions = await buildTransactionsQuery
      .select(({ fn }) => [
        fn.countAll().over().$castTo<number>().as('total'),
        'Transactions.id',
        'Transactions.status',
        'Transactions.offerId',
        'Transactions.orderBumpIds',
        'Buyers.name',
        'Buyers.email',
        'Buyers.telephone',
        'Buyers.address',
        'Buyers.document',
        'Transactions.amount',
        'Transactions.subscriptionId',
        'Transactions.type',
        'Transactions.createdAt',
        'Gateways.name as gateway',
        'Transactions.installments',
        'Trackings.utmCampaign',
        'Trackings.utmContent',
        'Trackings.utmMedium',
        'Trackings.utmSource',
        'Trackings.utmTerm',
      ])
      .orderBy(this.resolveOrderByExpression(column || 'createdAt', order || 'desc'))
      .limit(limit)
      .offset(offset)
      .execute()

    let affiliationSplits: Array<{
      transactionId: string
      amount: number
      firstName: string
      lastName: string
      email: string
    }> = []
    let coproductionSplits: Array<{
      transactionId: string
      amount: number
      firstName: string
      lastName: string
      email: string
    }> = []

    if (transactions.length) {
      ;[affiliationSplits, coproductionSplits] = await Promise.all([
        this.db
          .selectFrom('Transactions')
          .innerJoin('AffiliateSplits', 'AffiliateSplits.transactionId', 'Transactions.id')
          .innerJoin('GatewaySellers', 'GatewaySellers.id', 'AffiliateSplits.gatewaySellerId')
          .innerJoin('Sellers', 'GatewaySellers.sellerId', 'Sellers.id')
          .select([
            'Transactions.id as transactionId',
            'AffiliateSplits.amount',
            'Sellers.firstName',
            'Sellers.lastName',
            'Sellers.email',
          ])
          .where(
            'Transactions.id',
            'in',
            transactions.map(({ id }) => id),
          )
          .where('Sellers.deletedAt', 'is', null)
          .where('GatewaySellers.deletedAt', 'is', null)
          .execute(),
        this.db
          .selectFrom('Transactions')
          .innerJoin('CoproductionSplits', 'CoproductionSplits.transactionId', 'Transactions.id')
          .innerJoin('GatewaySellers', 'GatewaySellers.id', 'CoproductionSplits.gatewaySellerId')
          .innerJoin('Sellers', 'GatewaySellers.sellerId', 'Sellers.id')
          .select([
            'Transactions.id as transactionId',
            'CoproductionSplits.amount',
            'Sellers.firstName',
            'Sellers.lastName',
            'Sellers.email',
          ])
          .where(
            'Transactions.id',
            'in',
            transactions.map(({ id }) => id),
          )
          .where('Sellers.deletedAt', 'is', null)
          .where('GatewaySellers.deletedAt', 'is', null)
          .execute(),
      ])
    }

    const [aggregations, allTransactionsPaidQuery] = await Promise.all([
      buildTransactionsQuery
        .where('Transactions.status', '=', 'paid')
        .select(({ fn }) => [
          fn.sum('Transactions.amount').as('totalSales'),
          fn.countAll().as('totalNumberOfSales'),
        ])
        .executeTakeFirst(),
      buildTransactionsQuery
        .select([
          'Transactions.id',
          'Transactions.offerId',
          'Transactions.amount',
          'Transactions.type',
          'Transactions.installments',
          'Transactions.orderBumpIds',
          'Transactions.status',
          'Gateways.name as gateway',
        ])
        .execute(),
    ])

    let allAffiliateSplits: Array<{ transactionId: string; amount: number }> = []
    let allCoproductionSplits: Array<{ transactionId: string; amount: number }> = []

    const paidTransactionIds = allTransactionsPaidQuery
      .filter((tx) => tx.status === 'paid')
      .map(({ id }) => id)

    if (paidTransactionIds.length > 0) {
      ;[allAffiliateSplits, allCoproductionSplits] = await Promise.all([
        this.db
          .selectFrom('Transactions')
          .innerJoin('AffiliateSplits', 'AffiliateSplits.transactionId', 'Transactions.id')
          .innerJoin('GatewaySellers', 'GatewaySellers.id', 'AffiliateSplits.gatewaySellerId')
          .select(['Transactions.id as transactionId', 'AffiliateSplits.amount'])
          .where('Transactions.id', 'in', paidTransactionIds)
          .where('GatewaySellers.deletedAt', 'is', null)
          .execute(),

        this.db
          .selectFrom('Transactions')
          .innerJoin('CoproductionSplits', 'CoproductionSplits.transactionId', 'Transactions.id')
          .innerJoin('GatewaySellers', 'GatewaySellers.id', 'CoproductionSplits.gatewaySellerId')
          .select(['Transactions.id as transactionId', 'CoproductionSplits.amount'])
          .where('Transactions.id', 'in', paidTransactionIds)
          .where('GatewaySellers.deletedAt', 'is', null)
          .execute(),
      ])
    }

    const offerIds = allTransactionsPaidQuery.reduce<Array<string>>(
      (acc, { offerId, orderBumpIds }) => {
        if (!acc.includes(offerId)) {
          acc.push(offerId)
        }

        if (orderBumpIds?.length) {
          for (const orderBumpId of orderBumpIds) {
            if (!acc.includes(orderBumpId)) {
              acc.push(orderBumpId)
            }
          }
        }

        return acc
      },
      [],
    )

    const offers = offerIds.length
      ? await this.productsDb
          .selectFrom('Offers')
          .selectAll()
          .where('Offers.id', 'in', offerIds)
          .execute()
      : []

    const offersById = new Map(offers.map((offer) => [offer.id, offer]))

    let totalSales = 0
    let totalOrderBumpsValue = 0
    let totalNetValue = 0
    let totalFeesValue = 0
    let totalInterestValue = 0
    let totalOrderBumpPercentageValue = 0

    for (const transaction of allTransactionsPaidQuery) {
      // validações de segurança
      if (transaction.status !== 'paid' || transaction.gateway !== 'iopay') continue
      if (transaction.amount === 0) continue

      const mainOffer = offersById.get(transaction.offerId)
      if (!mainOffer) continue

      // valor da oferta principal
      const mainOfferPrice =
        mainOffer.newPrice != null && mainOffer.newPrice > 0
          ? mainOffer.newPrice
          : mainOffer.originalPrice

      let value = mainOfferPrice
      let bumpsValue = 0

      if (transaction.orderBumpIds?.length) {
        for (const orderBumpId of transaction.orderBumpIds) {
          const bump = offersById.get(orderBumpId)
          if (!bump) continue

          const bumpPrice =
            bump.newPrice != null && bump.newPrice > 0 ? bump.newPrice : bump.originalPrice

          bumpsValue += bumpPrice
        }
      }

      value += bumpsValue
      totalSales += value
      totalOrderBumpsValue += bumpsValue

      const interest = Math.max(transaction.amount - value, 0)
      totalInterestValue += interest

      const clickmaxFee = this.calculateClickmaxFee(value)

      const affiliateSplitAmount = allAffiliateSplits
        .filter((split) => split.transactionId === transaction.id)
        .reduce((sum, split) => sum + split.amount, 0)

      const coproductionSplitAmount = allCoproductionSplits
        .filter((split) => split.transactionId === transaction.id)
        .reduce((sum, split) => sum + split.amount, 0)

      const totalFee = clickmaxFee + coproductionSplitAmount + affiliateSplitAmount
      const netValue = value - totalFee

      totalFeesValue += totalFee
      totalNetValue += netValue
    }

    const safeNumber = (value: number): number => {
      return Number.isFinite(value) && !Number.isNaN(value) ? value : 0
    }

    totalOrderBumpPercentageValue =
      totalSales > 0 ? safeNumber((totalOrderBumpsValue / totalSales) * 100) : 0

    return {
      ...paginate(
        transactions.map((transaction) => {
          const affiliation = affiliationSplits.find(
            ({ transactionId }) => transactionId === transaction.id,
          )
          const coproductions = coproductionSplits.filter(
            ({ transactionId }) => transactionId === transaction.id,
          )

          const offer = offersById.get(transaction.offerId)

          if (!offer) {
            throw new Error(`Offer with id ${transaction.offerId} not found`)
          }

          const mainOfferPrice =
            offer?.newPrice != null && offer?.newPrice > 0
              ? offer.newPrice
              : (offer?.originalPrice ?? 0)

          let bumpsValue = 0

          if (transaction.orderBumpIds?.length) {
            for (const orderBumpId of transaction.orderBumpIds) {
              const bump = offersById.get(orderBumpId)
              if (!bump) continue

              const bumpPrice =
                bump.newPrice != null && bump.newPrice > 0 ? bump.newPrice : bump.originalPrice

              bumpsValue += bumpPrice
            }
          }

          const value = mainOfferPrice + bumpsValue

          const clickmaxFee = this.calculateClickmaxFee(value)

          const totalCoproduction = coproductions.reduce((acc, { amount }) => acc + amount, 0)

          const discounts = totalCoproduction + (affiliation?.amount || 0)

          const commission = value - clickmaxFee - discounts

          const telephone =
            typeof transaction?.telephone === 'object'
              ? `${transaction.telephone.countryCode} ${transaction.telephone.areaCode} ${transaction.telephone.number}`?.trim()
              : null

          const address =
            typeof transaction?.address === 'object' && Object.keys(transaction.address).length > 0
              ? transaction.address
              : null

          const orderBumps =
            transaction.orderBumpIds?.flatMap((bumpId) => {
              const bump = offersById.get(bumpId)
              if (!bump) return []

              const bumpValue =
                bump.newPrice && bump.newPrice > 0 ? bump.newPrice : bump.originalPrice
              const bumpPercentage = value > 0 ? Math.round((bumpValue / value) * 100) : 0

              return [
                {
                  id: bump.id,
                  name: bump.name,
                  value: bumpValue,
                  netValue: bumpValue - this.calculateClickmaxFee(bumpValue),
                  percentage: bumpPercentage,
                },
              ]
            }) ?? []

          const mainOfferNetValue = mainOfferPrice - this.calculateClickmaxFee(mainOfferPrice)

          const transactionPaid = transaction.status === 'paid'

          return {
            shortenCode: shortenId(transaction.id),
            code: transaction.id,
            offer: offer.name,
            buyer: {
              name: transaction.name,
              email: transaction.email,
              telephone,
              address,
              document: transaction.document ?? null,
            },
            createdAt: transaction.createdAt,
            offerTypeIsRecurrent: offer.isRecurrent,
            saleValue: value,
            mainOfferNetValue: transactionPaid ? mainOfferNetValue : 0,
            commission: transactionPaid ? commission : 0,
            paymentMethod: transaction.type,
            status: transaction.status as Static<
              typeof DashboardMySalesResponse
            >['data'][0]['status'],
            utms: {
              utmCampaign: transaction.utmCampaign ?? undefined,
              utmContent: transaction.utmContent ?? undefined,
              utmMedium: transaction.utmMedium ?? undefined,
              utmSource: transaction.utmSource ?? undefined,
              utmTerm: transaction.utmTerm ?? undefined,
            },
            gateway: transaction.gateway,
            orderBumps: transactionPaid ? orderBumps : [],
          }
        }),
        transactions?.[0]?.total || 0,
        filters.perPage,
      ),
      aggregations: {
        totalSales: totalSales, //valor bruto da venda
        totalSalesNetValue: totalNetValue,
        totalNumberOfSales: Number(aggregations?.totalNumberOfSales) || 0,
        totalInterestValue: totalInterestValue, //valor dos juros somados
        comissions: totalFeesValue,
        totalOrderBumps: {
          value: totalOrderBumpsValue,
          netValue: totalOrderBumpsValue - this.calculateClickmaxFee(totalOrderBumpsValue),
          percentage: totalOrderBumpPercentageValue,
        },
      },
    }
  }

  async getTransactionAggregations(ownerId: string) {
    return await Promise.all([
      this.db
        .selectFrom('GatewaySellers')
        .innerJoin('Transactions', 'Transactions.gatewaySellerId', 'GatewaySellers.id')
        .where('GatewaySellers.sellerId', '=', ownerId)
        .where('GatewaySellers.deletedAt', 'is', null)
        .where('Transactions.status', '=', 'paid')
        .select(({ fn }) => [
          fn.sum('Transactions.amount').as('totalSales'),
          fn.countAll().as('totalNumberOfSales'),
        ])
        .executeTakeFirst(),
      this.db
        .selectFrom('GatewaySellers')
        .innerJoin('Transactions', 'Transactions.gatewaySellerId', 'GatewaySellers.id')
        .where('GatewaySellers.sellerId', '=', ownerId)
        .where('GatewaySellers.deletedAt', 'is', null)
        .where('Transactions.status', '=', 'paid')
        .select([
          'Transactions.id',
          'Transactions.amount',
          'Transactions.type',
          'Transactions.installments',
          'Transactions.offerId',
          'Transactions.orderBumpIds',
        ])
        .execute(),
    ])
  }

  async getSaleDetails(ownerId: string, id: string) {
    type Status = Static<typeof TransactionStatus>

    const [transaction, transactionHistories] = await Promise.all([
      this.db
        .selectFrom('GatewaySellers')
        .innerJoin('Transactions', 'Transactions.gatewaySellerId', 'GatewaySellers.id')
        .innerJoin('GatewayBuyers', 'Transactions.gatewayBuyerId', 'GatewayBuyers.id')
        .innerJoin('Buyers', 'GatewayBuyers.buyerId', 'Buyers.id')
        .innerJoin('Gateways', 'GatewaySellers.gatewayId', 'Gateways.id')
        .leftJoin('Trackings', 'Trackings.id', 'Transactions.trackingId')
        .where('Transactions.id', '=', id)
        .where('GatewaySellers.sellerId', '=', ownerId)
        .where('GatewaySellers.deletedAt', 'is', null)
        .select([
          'Transactions.id',
          'Transactions.offerId',
          'Transactions.amount',
          'Transactions.status',
          'Transactions.type',
          'Transactions.installments',
          'Transactions.subscriptionId',
          'Transactions.orderBumpIds',
          'Transactions.createdAt',
          'Buyers.name',
          'Buyers.email',
          'Buyers.document',
          'Buyers.telephone',
          'Buyers.address',
          'Trackings.utmCampaign',
          'Trackings.utmContent',
          'Trackings.utmMedium',
          'Trackings.utmSource',
          'Trackings.utmTerm',
          'Gateways.name as gateway',
        ])
        .executeTakeFirstOrThrow(),
      this.db
        .selectFrom('TransactionHistories')
        .select(['status', 'createdAt'])
        .$castTo<{ status: Status; createdAt: Date }>()
        .where('transactionId', '=', id)
        .orderBy('createdAt', 'asc')
        .execute(),
    ])

    const [affiliation, coproductions, offer, lastPaymentSubscription, producer, bumpOffers] =
      await Promise.all([
        this.db
          .selectFrom('Transactions')
          .innerJoin('AffiliateSplits', 'AffiliateSplits.transactionId', 'Transactions.id')
          .innerJoin('GatewaySellers', 'GatewaySellers.id', 'AffiliateSplits.gatewaySellerId')
          .innerJoin('Sellers', 'GatewaySellers.sellerId', 'Sellers.id')
          .select([
            'AffiliateSplits.amount',
            'Sellers.firstName',
            'Sellers.lastName',
            'Sellers.email',
          ])
          .where('Transactions.id', '=', transaction.id)
          .where('Sellers.deletedAt', 'is', null)
          .where('GatewaySellers.deletedAt', 'is', null)
          .executeTakeFirst(),
        this.db
          .selectFrom('Transactions')
          .innerJoin('CoproductionSplits', 'CoproductionSplits.transactionId', 'Transactions.id')
          .innerJoin('GatewaySellers', 'GatewaySellers.id', 'CoproductionSplits.gatewaySellerId')
          .innerJoin('Sellers', 'GatewaySellers.sellerId', 'Sellers.id')
          .select([
            'CoproductionSplits.amount',
            'Sellers.firstName',
            'Sellers.lastName',
            'Sellers.email',
          ])
          .where('Transactions.id', '=', transaction.id)
          .where('Sellers.deletedAt', 'is', null)
          .where('GatewaySellers.deletedAt', 'is', null)
          .execute(),
        this.productsDb
          .selectFrom('Offers')
          .innerJoin('Products', 'Offers.productId', 'Products.id')
          .where('Offers.id', '=', transaction.offerId)
          .select([
            'Offers.name as offerName',
            'Offers.currency',
            'Offers.isRecurrent',
            'Offers.limitToRefund',
            'Offers.newPrice',
            'Offers.originalPrice',
            'Products.name as productName',
          ])
          .executeTakeFirstOrThrow(),
        this.db
          .selectFrom('Transactions')
          .select(['createdAt'])
          .where('subscriptionId', '=', transaction.subscriptionId)
          .where('status', '=', 'paid')
          .orderBy('createdAt', 'desc')
          .executeTakeFirst(),
        this.apiDb
          .selectFrom('Users')
          .where('id', '=', ownerId)
          .select(['firstName', 'lastName'])
          .executeTakeFirstOrThrow(),
        this.productsDb
          .selectFrom('Offers')
          .select(['id', 'name', 'newPrice', 'originalPrice'])
          .where('id', 'in', transaction.orderBumpIds ?? [])
          .execute(),
      ])

    const mainOfferPrice =
      offer.newPrice && offer.newPrice > 0 ? offer.newPrice : offer.originalPrice
    const bumpsValue = bumpOffers.reduce(
      (sum, bump) =>
        sum + (bump.newPrice && bump.newPrice > 0 ? bump.newPrice : bump.originalPrice),
      0,
    )
    const valueTotal = mainOfferPrice + bumpsValue

    const orderBumps = bumpOffers.map((bump) => {
      const value = bump.newPrice && bump.newPrice > 0 ? bump.newPrice : bump.originalPrice
      const percentage = (value / valueTotal) * 100
      return {
        id: bump.id,
        name: bump.name,
        value,
        netValue: value - this.calculateClickmaxFee(value),
        percentage: Math.round(percentage * 100) / 100,
      }
    })

    const clickmaxFee = this.calculateClickmaxFee(valueTotal)
    const totalCoproduction = coproductions.reduce((acc, { amount }) => acc + amount, 0)
    const totalFee = clickmaxFee + totalCoproduction + (affiliation?.amount || 0)
    const commission = valueTotal - totalFee
    const installments = transaction.installments || 1
    const installmentValue = transaction.amount / installments
    const interest = transaction.amount - valueTotal
    const approvedAt = transactionHistories.find((t) => t.status === 'paid')?.createdAt

    const calculateWarrantyStatus = async () => {
      const limitToRefund = offer.limitToRefund!
      let createdAt = transaction.createdAt

      if (offer.isRecurrent) {
        const result = await this.db
          .selectFrom('Transactions')
          .select(['createdAt'])
          .where('subscriptionId', '=', transaction.subscriptionId)
          .where('status', '=', 'paid')
          .orderBy('createdAt', 'asc')
          .executeTakeFirstOrThrow()

        createdAt = result.createdAt
      }

      const approvalDate = new Date(createdAt)
      const currentDate = new Date()
      const differenceMs = currentDate.getTime() - approvalDate.getTime()
      const differenceDays = Math.floor(differenceMs / (1000 * 60 * 60 * 24))

      const warrantyStatus: warrantyStatus = differenceDays < limitToRefund ? 'active' : 'expired'

      return {
        warranty: {
          approvalDate: approvalDate,
          warrantyPeriodDays: limitToRefund,
          warrantyStatus: warrantyStatus,
        },
      }
    }

    return {
      code: transaction.id,
      shortenCode: shortenId(transaction.id),
      status: transaction.status as Status,
      details: {
        currency: offer.currency,
        createdAt: transaction.createdAt,
        approvedAt,
        cancelledAt: transactionHistories.find((t) => t.status !== 'paid' && t.status !== 'pending')
          ?.createdAt,
      },
      product: {
        name: offer.productName,
        offer: offer.offerName,
        price: mainOfferPrice,
        offerTypeIsRecurrent: offer.isRecurrent,
        approvalDate: approvedAt,
        lastPaymentDate: offer.isRecurrent ? lastPaymentSubscription?.createdAt : approvedAt,
        dueDay: undefined,
        producer: `${producer.firstName} ${producer.lastName}`,
      },
      payment: {
        method: transaction.type,
        offerPrice: valueTotal,
        installments,
        installmentValue,
        interest,
        totalPaidByBuyer: transaction.amount,
        baseValueForCommission: valueTotal,
        mainOfferNetValue: mainOfferPrice - this.calculateClickmaxFee(mainOfferPrice),
        clickmaxFee,
        membershipFee: totalCoproduction + (affiliation?.amount || 0),
        extraServices: undefined,
        yourCommission: commission,
        orderBumps,
      },
      ...(offer.limitToRefund && (await calculateWarrantyStatus())),
      gateway: transaction.gateway,
    }
  }

  async getDetailsBuyerSale(transactionId: string, ownerId: string) {
    const buyerDetail = await this.db
      .selectFrom('Transactions')
      .innerJoin('GatewayBuyers', 'Transactions.gatewayBuyerId', 'GatewayBuyers.id')
      .innerJoin('Buyers', 'GatewayBuyers.buyerId', 'Buyers.id')
      .where('Transactions.id', '=', transactionId)
      .select([
        'GatewayBuyers.id as gatewayBuyerId',
        'GatewayBuyers.buyerId',
        'Buyers.name',
        'Buyers.email',
        'Buyers.telephone',
        'Buyers.document',
        'Buyers.address',
        'Buyers.leadId',
      ])
      .executeTakeFirstOrThrow()

    const lead = await this.crmDb
      .selectFrom('Leads')
      .select(['id'])
      .where('email', '=', buyerDetail.email)
      .where('ownerId', '=', ownerId)
      .executeTakeFirst()

    const { address, ...buyerWithoutAddress } = buyerDetail

    return {
      buyer: {
        ...buyerWithoutAddress,
        leadId: buyerWithoutAddress.leadId || lead?.id || null,
      },
      address,
    }
  }

  async getDetailsUtmsSale(transactionId: string) {
    const utms = await this.db
      .selectFrom('Transactions')
      .innerJoin('Trackings', 'Transactions.trackingId', 'Trackings.id')
      .where('Transactions.id', '=', transactionId)
      .select([
        'Trackings.utmSource',
        'Trackings.utmCampaign',
        'Trackings.utmMedium',
        'Trackings.utmContent',
        'Trackings.utmTerm',
      ])
      .executeTakeFirst()

    return { utms: { ...utms } }
  }

  async getUnavailableBalanceAggregate(ownerId: string): Promise<number> {
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    const paidTransactions = await this.db
      .selectFrom('GatewaySellers')
      .innerJoin('Transactions', 'Transactions.gatewaySellerId', 'GatewaySellers.id')
      .innerJoin('GatewayBuyers', 'Transactions.gatewayBuyerId', 'GatewayBuyers.id')
      .innerJoin('Buyers', 'GatewayBuyers.buyerId', 'Buyers.id')
      .innerJoin('Gateways', 'Gateways.id', 'GatewayBuyers.gatewayId')
      .where('GatewaySellers.sellerId', '=', ownerId)
      .where('GatewaySellers.deletedAt', 'is', null)
      .where('Transactions.createdAt', '>=', thirtyDaysAgo)
      .where('Transactions.status', '=', 'paid')
      .select([
        'Transactions.id',
        'Transactions.amount',
        'Transactions.type',
        'Transactions.installments',
      ])
      .execute()

    if (paidTransactions.length === 0) {
      return 0
    }

    const [affiliateSplits, coproductionSplits] = await Promise.all([
      this.db
        .selectFrom('Transactions')
        .innerJoin('AffiliateSplits', 'AffiliateSplits.transactionId', 'Transactions.id')
        .innerJoin('GatewaySellers', 'GatewaySellers.id', 'AffiliateSplits.gatewaySellerId')
        .select(['Transactions.id as transactionId', 'AffiliateSplits.amount'])
        .where(
          'Transactions.id',
          'in',
          paidTransactions.map(({ id }) => id),
        )
        .where('GatewaySellers.deletedAt', 'is', null)
        .execute(),

      this.db
        .selectFrom('Transactions')
        .innerJoin('CoproductionSplits', 'CoproductionSplits.transactionId', 'Transactions.id')
        .innerJoin('GatewaySellers', 'GatewaySellers.id', 'CoproductionSplits.gatewaySellerId')
        .select(['Transactions.id as transactionId', 'CoproductionSplits.amount'])
        .where(
          'Transactions.id',
          'in',
          paidTransactions.map(({ id }) => id),
        )
        .where('GatewaySellers.deletedAt', 'is', null)
        .execute(),
    ])

    let totalCommissions = 0

    for (const transaction of paidTransactions) {
      const { commission } = await this.calculateSalesCommission(
        transaction,
        affiliateSplits,
        coproductionSplits,
      )
      totalCommissions += commission
    }
    return totalCommissions
  }

  private async calculateSalesCommission(
    transaction: {
      id: string
      amount: number
      type: TransactionType
      installments: number | null
    },
    affiliateSplits: { transactionId: string; amount: number }[],
    coproductionSplits: { transactionId: string; amount: number }[],
  ) {
    const value =
      transaction.type === 'credit'
        ? this.checkoutService.calculateTotalNetValue(
            transaction.amount / (transaction.installments || 1),
            transaction.installments || 1,
          )
        : transaction.amount

    const clickmaxFee = this.calculateClickmaxFee(value)

    const affiliateSplitAmount = affiliateSplits.find(
      (split) => split.transactionId === transaction.id,
    )

    const coproductionSplitAmount = coproductionSplits
      .filter((split) => split.transactionId === transaction.id)
      .reduce((sum, split) => sum + split.amount, 0)

    const totalFee = clickmaxFee + coproductionSplitAmount + (affiliateSplitAmount?.amount || 0)
    const commission = transaction.amount - totalFee

    return {
      commission,
      totalFee,
      clickmaxFee,
    }
  }

  async sendsSalesNotificationToApp({
    data,
    log,
  }: {
    data: Static<typeof CheckoutTransactionPaidV1>
    log: FastifyBaseLogger | null
  }) {
    const dispatcher = this.getDispatcher()

    const [transaction, affiliation, coproductions] = await Promise.all([
      this.clickmaxDb
        .selectFrom('payments.Transactions')
        .innerJoin('products.Offers', 'products.Offers.id', 'payments.Transactions.offerId')
        .select([
          'payments.Transactions.id',
          'payments.Transactions.amount',
          'payments.Transactions.installments',
          'payments.Transactions.type',
          'payments.Transactions.offerId',
          'products.Offers.checkoutImages',
          'products.Offers.ownerId',
          'products.Offers.newPrice',
          'products.Offers.originalPrice',
        ])
        .where('payments.Transactions.id', '=', data.transactionId)
        .where('payments.Transactions.status', '=', 'paid')
        .executeTakeFirstOrThrow(),
      this.clickmaxDb
        .selectFrom('payments.Transactions')
        .innerJoin(
          'payments.AffiliateSplits',
          'payments.AffiliateSplits.transactionId',
          'payments.Transactions.id',
        )
        .innerJoin(
          'payments.GatewaySellers',
          'payments.GatewaySellers.id',
          'payments.AffiliateSplits.gatewaySellerId',
        )
        .innerJoin('payments.Sellers', 'payments.GatewaySellers.sellerId', 'payments.Sellers.id')
        .select(['payments.AffiliateSplits.amount', 'payments.Transactions.id as transactionId'])
        .where('payments.Transactions.id', '=', data.transactionId)
        .where('payments.Sellers.deletedAt', 'is', null)
        .where('payments.GatewaySellers.deletedAt', 'is', null)
        .executeTakeFirst(),
      this.clickmaxDb
        .selectFrom('payments.Transactions')
        .innerJoin(
          'payments.CoproductionSplits',
          'payments.CoproductionSplits.transactionId',
          'payments.Transactions.id',
        )
        .innerJoin(
          'payments.GatewaySellers',
          'payments.GatewaySellers.id',
          'payments.CoproductionSplits.gatewaySellerId',
        )
        .innerJoin('payments.Sellers', 'payments.GatewaySellers.sellerId', 'payments.Sellers.id')
        .select(['payments.CoproductionSplits.amount', 'payments.Transactions.id as transactionId'])
        .where('payments.Transactions.id', '=', data.transactionId)
        .where('payments.Sellers.deletedAt', 'is', null)
        .where('payments.GatewaySellers.deletedAt', 'is', null)
        .execute(),
    ])

    const { commission } = await this.calculateSalesCommission(
      transaction,
      affiliation ? [affiliation] : [],
      coproductions,
    )

    // Formats to Brazilian currency, e.g., R$ 97,00
    const commissionFormatted = (commission / 100).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    })

    let image = 'https://clickmax.io/favicon.ico'
    if (transaction.checkoutImages.cover.title) {
      image = this.s3.projects.getUrl([
        transaction.ownerId,
        'offers',
        transaction.offerId,
        'thumbnail',
      ])
    }

    const paymentMethod = formatPaymentMethod(transaction.type)

    await dispatcher.dispatch(
      'user.mobile.notify.v1',
      {
        id: transaction.ownerId,
        notifications: [
          {
            title: `Venda realizada com o ${paymentMethod} Clickmax`,
            body: `Sua comissão: ${commissionFormatted} - ${shortenId(transaction.id)}`,
            icon: image,
            richContent: {
              image,
            },
          },
        ],
      },
      { mode: 'realtime', logger: log },
    )
  }

  async sendsNotificationOfPixAndBoletoGeneratedToApp({
    data,
    log,
  }: {
    data: Static<typeof CheckoutPixGeneratedV1> | Static<typeof CheckoutBoletoGeneratedV1>
    log: FastifyBaseLogger | null
  }) {
    const dispatcher = this.getDispatcher()

    const transaction = await this.clickmaxDb
      .selectFrom('payments.Transactions')
      .innerJoin('products.Offers', 'products.Offers.id', 'payments.Transactions.offerId')
      .select([
        'payments.Transactions.id',
        'payments.Transactions.amount',
        'payments.Transactions.installments',
        'payments.Transactions.type',
        'payments.Transactions.offerId',
        'products.Offers.checkoutImages',
        'products.Offers.ownerId',
        'products.Offers.newPrice',
        'products.Offers.originalPrice',
      ])
      .where('payments.Transactions.id', '=', data.transactionId)
      .where('payments.Transactions.type', 'is not', 'credit')
      .executeTakeFirstOrThrow()

    // Formats to Brazilian currency, e.g., R$ 97,00
    const commissionFormatted = (transaction.amount / 100).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    })

    let image = 'https://clickmax.io/favicon.ico'
    if (transaction.checkoutImages.cover.title) {
      image = this.s3.projects.getUrl([
        transaction.ownerId,
        'offers',
        transaction.offerId,
        'thumbnail',
      ])
    }

    const paymentMethod = formatPaymentMethod(transaction.type)

    await dispatcher.dispatch(
      'user.mobile.notify.v1',
      {
        id: transaction.ownerId,
        notifications: [
          {
            title: `${paymentMethod} Gerado Clickmax`,
            body: `Valor: ${commissionFormatted}`,
            icon: image,
            richContent: {
              image,
            },
          },
        ],
      },
      { mode: 'realtime', logger: log },
    )
  }
}
