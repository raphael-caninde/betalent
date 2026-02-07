import type { CrmKyselyDb } from '@clickmax/models/crm'
import type { PaymentsKyselyDb } from '@clickmax/models/payments'
import type { FastifyBaseLogger } from 'fastify'
import { Env } from '../util/environment.js'

export class LeadService {
  constructor(
    private db: PaymentsKyselyDb,
    private crmDb: CrmKyselyDb,
  ) {}

  async getOrCreateLead(
    {
      ownerId,
      email,
      visitorId,
      projectId,
      pageId,
      fullName,
      telephone,
      document,
      utmSource,
      utmMedium,
      utmCampaign,
      utmTerm,
      utmContent,
      buyerId,
      address,
    }: {
      ownerId: string
      email: string
      visitorId?: string
      projectId?: string
      pageId?: string
      fullName?: string
      telephone?: { countryCode?: string; areaCode?: string; number?: string }
      document?: string
      utmSource?: string
      utmMedium?: string
      utmCampaign?: string
      utmTerm?: string
      utmContent?: string
      buyerId?: string
      address?: {
        number?: string | null
        street?: string | null
        complement?: string | null
        neighborhood?: string | null
        city?: string | null
        state?: string | null
        country?: string | null
        zipCode?: string | null
        referencePoint?: string | null
      }
    },
    log: FastifyBaseLogger | null,
  ) {
    let lead = await this.crmDb
      .selectFrom('Leads')
      .select(['id'])
      .where('email', '=', email)
      .where('ownerId', '=', ownerId)
      .executeTakeFirst()

    if (!lead) {
      try {
        const crmUrl = Env.CLICKMAX_CRM_BASE_URL
        const response = await fetch(`${crmUrl}/lead/internal`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            [Env.CLICKMAX_INTERNAL_HEADER]: Env.CLICKMAX_INTERNAL_SECRET,
            [Env.CLICKMAX_INTERNAL_HEADER_OID]: ownerId,
          },
          body: JSON.stringify({
            visitorId,
            ownerId,
            projectId,
            pageId,
            email: email,
            fullName,
            telephone: telephone
              ? `${telephone.countryCode}${telephone.areaCode}${telephone.number}`.replace(
                  /\D/gm,
                  '',
                )
              : undefined,
            utmSource,
            utmMedium,
            utmCampaign,
            utmTerm,
            utmContent,
            address,
          }),
        })

        const createdLead = (await response.json()) as { leadId: string }
        log?.info({ createdLead }, 'Created Lead after /lead/internal')
        lead = { id: createdLead?.leadId }
      } catch (error) {
        log?.error(error, 'Error creating lead')

        lead = { id: '00000000-0000-0000-0000-000000000000' } // só para garantir que não vai dar erro por falta de lead
      }

      if (buyerId) {
        try {
          await this.db
            .updateTable('Buyers')
            .set({ leadId: lead.id, updatedAt: new Date() })
            .where('id', '=', buyerId)
            .execute()
        } catch (error) {
          log?.error(error, 'Error updating buyer')
        }
      }
    }
    if (lead && (address || document)) {
      try {
        await this.crmDb
          .updateTable('Leads')
          .set({
            ...(address && {
              address: JSON.stringify(address),
              city: address.city,
              state: address.state,
            }),
            ...(document && { document }),
            updatedAt: new Date(),
          })
          .where('id', '=', lead.id)
          .execute()
      } catch (error) {
        log?.error(error, 'Error updating lead address')
      }
    }

    return { id: lead.id }
  }
}
