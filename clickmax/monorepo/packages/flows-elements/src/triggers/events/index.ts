import { Kind, type Static, Type } from '@sinclair/typebox'

import * as CrmTriggerEvents from './crm.js'
import * as BirthdayEvents from './lead-birthday.js'
import * as PaymentsEvents from './payments.js'

export const TriggerEvents = [
  ...Object.values(CrmTriggerEvents),
  ...Object.values(PaymentsEvents),
  ...Object.values(BirthdayEvents),
].filter((x) => Kind in x && '$id' in x)

export type TriggerStepEventSchema = Static<typeof TriggerStepEventSchema>
export const TriggerStepEventSchema = Type.Union(
  TriggerEvents.map((t) => Type.Ref(t)),
  { $id: 'TriggerStepEvent' },
)
