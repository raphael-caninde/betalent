import { CrmLeadBirthdayReminderV1 } from '@clickmax/crm-events'
import type { Static } from '@sinclair/typebox'
import { createTriggerEvent } from '../base-event.js'

export type TriggerEventLeadBirthdaySchema = Static<typeof TriggerEventLeadBirthdaySchema>
export const TriggerEventLeadBirthdaySchema = createTriggerEvent(
  'event',
  CrmLeadBirthdayReminderV1,
  ['leadId'],
  { $id: 'TriggerEventLeadBirthday' },
)
