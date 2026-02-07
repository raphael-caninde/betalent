import { kClickMaxEvent, listener } from '@clickmax/base-events'
import { CrmLeadCreateV1, CrmLeadUpsertV2 } from '@clickmax/crm-events'
import type { FastifyInstance } from 'fastify'
// cria um novo lead
export const CrmLeadCreateV1Listener = listener(
  CrmLeadCreateV1,
  async (context: FastifyInstance, data) => {
    await context.crmServices.leads.createLeadByEvent(data)
  },
)

// apenas atualiza os dados da lead
export const CrmLeadUpsertV2Listener = listener(
  CrmLeadUpsertV2,
  async (context: FastifyInstance, data) => {
    await context.crmServices.leads.updateLeadByEvent(data)
    await context.crmServices.leadsActivities.crm.registerLeadUpsertActivity(
      data,
      'leadUpdated',
      'Lead',
      CrmLeadUpsertV2[kClickMaxEvent],
    )
  },
)
