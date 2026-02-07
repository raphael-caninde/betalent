import { CrmLeadActivitiesEvents, CrmLeadActivitiesListeners } from './lead-activities.crm.js'
import {
  HermesLeadActivitiesEvents,
  HermesLeadActivitiesListeners,
} from './lead-activities.hermes.js'
import {
  PaymentsLeadActivitiesEvents,
  PaymentsLeadActivitiesListeners,
} from './lead-activities.payments.js'

export const LeadActivitiesListeners = [
  ...PaymentsLeadActivitiesListeners,
  ...CrmLeadActivitiesListeners,
  ...HermesLeadActivitiesListeners,
]

export type LeadActivitiesEvents = (typeof LeadActivitiesEvents)[number]
export const LeadActivitiesEvents = [
  ...PaymentsLeadActivitiesEvents,
  ...CrmLeadActivitiesEvents,
  ...HermesLeadActivitiesEvents,
]
