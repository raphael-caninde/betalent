import { Dispatcher, eventsPluginFactory } from '@clickmax/base-events'
import {
  CrmLeadBirthdayReminderV1,
  CrmLeadCapturedV1,
  CrmLeadCreatedV1,
  CrmLeadCreateV1,
  CrmLeadDeletedV1,
  CrmLeadUpsertV2,
} from '@clickmax/crm-events'
import type { FastifyInstance } from 'fastify'
import { Env } from '../util/environment.js'
import { CrmLeadCreateV1Listener, CrmLeadUpsertV2Listener } from './listeners/create-lead.js'
import { LeadActivitiesEvents, LeadActivitiesListeners } from './listeners/lead-activities.js'

declare module 'fastify' {
  interface FastifyInstance {
    dispatcher: CrmDispatcher
  }
}

export type CrmDispatcher = ReturnType<typeof factory>

const factory = (scope: FastifyInstance) =>
  new Dispatcher({
    events: [
      CrmLeadBirthdayReminderV1,
      CrmLeadDeletedV1,
      CrmLeadCreateV1,
      CrmLeadCreatedV1,
      CrmLeadUpsertV2,
      CrmLeadCapturedV1,
      ...LeadActivitiesEvents,
    ] as const,
    handlers: [CrmLeadCreateV1Listener, CrmLeadUpsertV2Listener, ...LeadActivitiesListeners],
    eventsDb: scope.eventsDb,
    logger: scope.log.child({ name: 'dispatcher' }),
    serviceSlug: Env.CLICKMAX_CRM_EVENTS_SLUG,
    context: scope,
  })

export const eventsPlugin = eventsPluginFactory({
  listen: Env.CLICKMAX_CRM_EVENTS,
  factory,
})
