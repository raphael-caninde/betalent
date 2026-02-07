import { kClickMaxEvent } from '@clickmax/base-events'
import type { CrmKyselyDb } from '@clickmax/models/crm'
import type { PaymentsKyselyDb } from '@clickmax/models/payments'
import {
  type CardRefusedV1,
  type CartAbandonmentV1,
  type CheckoutAttemptV1,
  type CheckoutBoletoGeneratedV1,
  type CheckoutChargebackRequestedV1,
  type CheckoutPageAccessV1,
  type CheckoutPixGeneratedV1,
  type CheckoutRefundRequestedV1,
  type CheckoutSubscriptionCanceledV1,
  type CheckoutSubscriptionCardChangedV1,
  type CheckoutSubscriptionCreatedV1,
  type CheckoutTransactionCreatedV1,
  type CheckoutTransactionErrorV1,
  CheckoutTransactionPaidV1,
  type OverdueBoletoV1,
  type PixExpiredV1,
} from '@clickmax/payments-events'
import type { Static } from '@sinclair/typebox'
import type { FastifyBaseLogger } from 'fastify'
import type { LeadActivitiesCategoriesSchema } from '../models.js'

export class PaymentsLeadActivitiesService {
  constructor(
    private crmDb: CrmKyselyDb,
    private paymentsDb: PaymentsKyselyDb,
  ) {}

  private async getLeadIdByBuyerId(buyerId: string) {
    const buyer = await this.paymentsDb
      .selectFrom('Buyers')
      .where('Buyers.id', '=', buyerId)
      .select('leadId')
      .executeTakeFirst()

    if (!buyer || !buyer.leadId) return null

    return buyer.leadId
  }

  private async getLeadIdByBuyerEmail(email: string, ownerId: string) {
    const lead = await this.crmDb
      .selectFrom('Leads')
      .where('ownerId', '=', ownerId)
      .where('email', '=', email)
      .select('id')
      .executeTakeFirst()

    if (!lead) {
      return null
    }

    return lead.id
  }

  async registerCheckoutTransactionOrPageAccessOrSubscriptionActivities(
    data:
      | Static<typeof CheckoutTransactionCreatedV1>
      | Static<typeof CheckoutTransactionPaidV1>
      | Static<typeof CheckoutPageAccessV1>
      | Static<typeof CheckoutSubscriptionCreatedV1>,
    name: string,
    category: LeadActivitiesCategoriesSchema,
    eventName: string,
    log: FastifyBaseLogger | null,
  ) {
    const leadId = data.leadId ?? (await this.getLeadIdByBuyerEmail(data.buyerEmail, data.ownerId))

    if (!leadId) {
      log?.error(data, 'Lead Not Found')
      return
    }

    await this.crmDb
      .insertInto('LeadActivity')
      .values({
        category,
        eventName,
        name,
        aggregateId: data.offerId,
        leadId: leadId,
        meta: { ...data },
      })
      .execute()

    /**
     * Registra atividade individual para cada order bump da transação paga
     */
    if (eventName === CheckoutTransactionPaidV1[kClickMaxEvent]) {
      const paidData = data as Static<typeof CheckoutTransactionPaidV1>
      if (paidData.orderBumps?.length) {
        const orderBumpActivities = paidData.orderBumps.map((offer) => ({
          category,
          eventName,
          name,
          aggregateId: offer,
          leadId: leadId,
          meta: { ...data, offerId: offer },
        }))

        await this.crmDb.insertInto('LeadActivity').values(orderBumpActivities).execute()
      }
    }
  }

  async registerCheckoutTransactionErrorActivities(
    data: Static<typeof CheckoutTransactionErrorV1>,
    name: string,
    category: LeadActivitiesCategoriesSchema,
    eventName: string,
    log: FastifyBaseLogger | null,
  ) {
    const leadId = await this.getLeadIdByBuyerEmail(data.buyerEmail, data.ownerId)

    if (!leadId) {
      log?.error(data, 'Lead Not Found')
      return
    }

    await this.crmDb
      .insertInto('LeadActivity')
      .values({
        category,
        eventName,
        name,
        aggregateId: data.offerId,
        leadId: leadId,
        meta: { ...data },
      })
      .execute()
  }

  async registerCheckoutActivities(
    data:
      | Static<typeof CheckoutBoletoGeneratedV1>
      | Static<typeof CheckoutPixGeneratedV1>
      | Static<typeof CheckoutChargebackRequestedV1>
      | Static<typeof CheckoutRefundRequestedV1>
      | Static<typeof CheckoutSubscriptionCardChangedV1>
      | Static<typeof CheckoutSubscriptionCanceledV1>,
    name: string,
    category: LeadActivitiesCategoriesSchema,
    eventName: string,
    log: FastifyBaseLogger | null,
  ) {
    const leadId = data.leadId ?? (await this.getLeadIdByBuyerId(data.buyerId))

    if (!leadId) {
      log?.error(data, 'Lead Not Found')
      return
    }

    await this.crmDb
      .insertInto('LeadActivity')
      .values({
        category,
        eventName,
        name,
        aggregateId: data.offerId,
        leadId: leadId,
        meta: { ...data },
      })
      .execute()
  }

  async registerExpiresOrRefusePaymentActivities(
    data:
      | Static<typeof OverdueBoletoV1>
      | Static<typeof PixExpiredV1>
      | Static<typeof CardRefusedV1>,
    name: string,
    category: LeadActivitiesCategoriesSchema,
    eventName: string,
  ) {
    await this.crmDb
      .insertInto('LeadActivity')
      .values({
        category,
        eventName,
        name,
        aggregateId: data.offerId,
        leadId: data.leadId,
        meta: { ...data },
      })
      .execute()
  }

  async registerCheckoutAttemptActivities(
    data: Static<typeof CheckoutAttemptV1>,
    name: string,
    category: LeadActivitiesCategoriesSchema,
    eventName: string,
  ) {
    await this.crmDb
      .insertInto('LeadActivity')
      .values({
        category,
        eventName,
        name,
        aggregateId: data.offerId,
        leadId: data.leadId,
        meta: { ...data },
      })
      .execute()
  }

  async registerCartAbandonmentActivities(
    data: Static<typeof CartAbandonmentV1>,
    name: string,
    category: LeadActivitiesCategoriesSchema,
    eventName: string,
  ) {
    await this.crmDb
      .insertInto('LeadActivity')
      .values({
        category,
        eventName,
        name,
        aggregateId: data.offerId,
        leadId: data.leadId,
        meta: { ...data },
      })
      .execute()
  }
}
