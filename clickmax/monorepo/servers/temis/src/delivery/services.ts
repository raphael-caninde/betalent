import crypto from 'node:crypto'
import { shortenId } from '@clickmax/api-utils'
import type { ClickmaxKyselyDb } from '@clickmax/models/clickmax'
import type { StorageS3 } from '@clickmax/storage'
import { httpErrors } from '@fastify/sensible'
import type { FastifyBaseLogger } from 'fastify'
import { sql } from 'kysely'
import type { TemisDispatcher } from '../events/plugin.js'
import { definedInProd } from '../util/assert.js'
import type { GetAllPurchasesDeliveredQuerystring, PartialBuyerSchema } from './models.js'

export class DeliveryService {
  constructor(
    private db: ClickmaxKyselyDb,
    private s3 = definedInProd<StorageS3>('s3'),
    private dispatcher = definedInProd<TemisDispatcher>('dispatcher'),
  ) {}

  async sendToken(email: string, logger: FastifyBaseLogger | null): Promise<number> {
    const buyer = await this.db
      .selectFrom('payments.Buyers')
      .where('email', '=', email)
      .select(['name', 'config'])
      .executeTakeFirstOrThrow()

    const access = {
      // Generate a secure 6-digit token
      token: crypto.randomInt(100000, 1000000),
      tries: 0,
      // 60 minutes
      expiresAt: new Date(Date.now() + 1000 * 60 * 60),
    }

    await this.db
      .updateTable('payments.Buyers')
      .set({ config: { ...buyer.config, access } })
      .where('email', '=', email)
      .execute()

    void this.dispatcher?.dispatch(
      'hermes.send.template.email.v1',
      {
        to: email,
        template: {
          alias: 'cm-access-token-template',
          model: {
            email,
            tokenCode: access.token.toString(),
          },
        },
      },
      {
        logger,
        mode: 'realtime',
      },
    )

    return access.token
  }

  async validateToken(email: string, token: number): Promise<PartialBuyerSchema> {
    const buyer = await this.db
      .selectFrom('payments.Buyers')
      .where('email', '=', email)
      .select(['id', 'name', 'email', 'config'])
      .executeTakeFirst()

    if (!buyer?.config.access) {
      throw httpErrors.unauthorized('Invalid email or token')
    }

    if (buyer.config.access.expiresAt < new Date() || buyer.config.access.tries > 2) {
      await this.db
        .updateTable('payments.Buyers')
        .set('config', sql`config - 'access'`)
        .where('email', '=', email)
        .execute()

      throw httpErrors.forbidden('Token expired or too many tries')
    }

    if (buyer.config.access.token !== token) {
      await this.db
        .updateTable('payments.Buyers')
        .set(
          'config',
          sql`jsonb_set(config, '{access,tries}', to_jsonb((config->'access'->>'tries')::int + 1), true)`,
        )
        .where('email', '=', email)
        .execute()

      throw httpErrors.forbidden('Invalid token')
    }

    return buyer
  }

  async getAllPurchasesDelivered(
    buyerId: string,
    { category, searchText, order }: GetAllPurchasesDeliveredQuerystring,
  ) {
    const transactions = await this.db
      .selectFrom(
        this.db
          .selectFrom('payments.Transactions')
          .innerJoin(
            'payments.GatewayBuyers',
            'payments.GatewayBuyers.id',
            'payments.Transactions.gatewayBuyerId',
          )
          .innerJoin('payments.Buyers', 'payments.Buyers.id', 'payments.GatewayBuyers.buyerId')
          .innerJoin('products.Offers', 'products.Offers.id', 'payments.Transactions.offerId')
          .innerJoin(
            'products.OfferDeliverables',
            'products.OfferDeliverables.offerId',
            'products.Offers.id',
          )
          .innerJoin(
            'products.Deliverables',
            'products.Deliverables.id',
            'products.OfferDeliverables.deliverablesId',
          )
          .where('payments.Buyers.id', '=', buyerId)
          .where('payments.Transactions.status', '=', 'paid')
          .where('products.Deliverables.deletedAt', 'is', null)
          .$if(!!category, (q) => q.where('products.Deliverables.category', '=', category!))
          .$if(!!searchText, (q) =>
            q.where((eb) =>
              eb.or([
                eb('products.Offers.name', 'ilike', `%${searchText}%`),
                eb('products.Offers.description', 'ilike', `%${searchText}%`),
                eb('products.Deliverables.title', 'ilike', `%${searchText}%`),
                eb('products.Deliverables.description', 'ilike', `%${searchText}%`),
              ]),
            ),
          )
          .select([
            'products.Offers.id as offerId',
            'products.Offers.type',
            'products.Offers.name',
            'products.Offers.ownerId',
            'payments.Transactions.id',
            'payments.Transactions.createdAt',
          ])
          .distinctOn('products.Offers.id')
          .orderBy('products.Offers.id')
          .orderBy('payments.Transactions.createdAt', order)
          .as('distinctTransactions'),
      )
      .selectAll()
      .orderBy('createdAt', order)
      .execute()

    const transactionsWithThumbnail = transactions.map((transaction) => ({
      ...transaction,
      thumbnail: this.s3?.projects.getUrl([
        transaction.ownerId,
        'offers',
        transaction.offerId,
        'thumbnail',
      ]),
    }))

    return transactionsWithThumbnail
  }

  async getAllDeliverablesByTransactionId(buyerId: string, transactionId: string) {
    const transaction = await this.db
      .selectFrom('payments.Transactions')
      .innerJoin(
        'payments.GatewayBuyers',
        'payments.GatewayBuyers.id',
        'payments.Transactions.gatewayBuyerId',
      )
      .innerJoin('payments.Buyers', 'payments.Buyers.id', 'payments.GatewayBuyers.buyerId')
      .innerJoin('products.Offers', 'products.Offers.id', 'payments.Transactions.offerId')
      .innerJoin(
        'payments.GatewaySellers',
        'payments.GatewaySellers.id',
        'payments.Transactions.gatewaySellerId',
      )
      .innerJoin('payments.Sellers', 'payments.Sellers.id', 'payments.GatewaySellers.sellerId')
      .where('payments.Buyers.id', '=', buyerId)
      .where('payments.Transactions.id', '=', transactionId)
      .where('payments.Transactions.status', '=', 'paid')
      .select([
        'payments.Transactions.offerId',
        'payments.Transactions.orderBumpIds',
        'payments.Transactions.id',
        'payments.Transactions.amount',
        'payments.Transactions.createdAt',
        'payments.Transactions.updatedAt',
        'payments.Sellers.firstName as sellerName',
        'products.Offers.ownerId',
        'products.Offers.name as offerName',
        'products.Offers.description as offerDescription',
        'products.Offers.supportEmail',
        'products.Offers.limitToRefund',
        'products.Offers.type as offerType',
      ])
      .executeTakeFirstOrThrow()

    const offerIds = [transaction.offerId, ...(transaction.orderBumpIds ?? [])]

    const deliverables = await this.db
      .selectFrom('products.Offers')
      .innerJoin(
        'products.OfferDeliverables',
        'products.OfferDeliverables.offerId',
        'products.Offers.id',
      )
      .innerJoin(
        'products.Deliverables',
        'products.Deliverables.id',
        'products.OfferDeliverables.deliverablesId',
      )
      .where('products.Deliverables.deletedAt', 'is', null)
      .where('products.OfferDeliverables.offerId', 'in', offerIds)
      .select([
        'products.Offers.name',
        'products.Offers.description',
        'products.Offers.supportEmail',
        'products.Offers.limitToRefund',
        'products.Offers.ownerId',
        'products.Offers.id as offerId',
        'products.Deliverables.id',
        'products.Deliverables.url',
        'products.Deliverables.title',
        'products.Deliverables.description',
        'products.Deliverables.type',
        'products.Deliverables.size',
        'products.Deliverables.createdAt',
        'products.Deliverables.updatedAt',
        'products.Deliverables.deletedAt',
        'products.Deliverables.ownerId',
        'products.Deliverables.category',
        'products.Deliverables.links',
        'products.Deliverables.event',
        'products.Deliverables.email',
        'products.Deliverables.membership',
      ])
      .execute()

    const processedDeliverables = deliverables
      .map((d) => {
        switch (d.category) {
          case 'file':
            return {
              id: d.id,
              title: d.title,
              type: d.type,
              url: d.url,
              category: 'file' as const,
            }
          case 'link':
            return {
              id: d.id,
              links: d.links,
              category: 'link' as const,
            }
          case 'event':
            return {
              id: d.id,
              event: d.event,
              url: d.url,
              category: 'event' as const,
            }
          case 'membership':
            return {
              id: d.id,
              link: d.membership?.adminAccess?.link,
              category: 'membership' as const,
            }
          default:
            return null
        }
      })
      .filter((d) => d !== null)

    const refundDeadline = new Date(transaction.createdAt)
    refundDeadline.setDate(refundDeadline.getDate() + (transaction.limitToRefund || 0))

    return {
      product: {
        type: transaction.offerType,
        name: transaction.offerName,
        description: transaction.offerDescription,
        supportEmail: transaction.supportEmail,
        thumbnail: this.s3?.projects.getUrl([
          transaction.ownerId,
          'offers',
          transaction.offerId,
          'thumbnail',
        ]),
      },
      deliverables: processedDeliverables,
      transaction: {
        shortenCode: shortenId(transaction.id),
        offerName: transaction.offerName,
        seller: transaction.sellerName,
        supportEmail: transaction.supportEmail,
        amount: transaction.amount,
        createdAt: transaction.createdAt,
        paymentDate: transaction.updatedAt,
        refundDeadline,
      },
    }
  }
}
