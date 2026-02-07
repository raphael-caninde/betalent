import { MakeEnum } from '@clickmax/models/base'
import { LeadActivitySchema } from '@clickmax/models/crm'
import { type Static, Type } from '@sinclair/typebox'
import { LeadActivitiesEvents } from '../events/listeners/lead-activities.js'

export type RegisteredLeadActivitySchema = Static<typeof RegisteredLeadActivitySchema>
export const RegisteredLeadActivitySchema = Type.Composite([
  LeadActivitySchema,
  Type.Object({
    meta: Type.Union(LeadActivitiesEvents),
  }),
])

export type LeadActivitiesCategoriesSchema = Static<typeof LeadActivitiesCategoriesSchema>
export const LeadActivitiesCategoriesSchema = MakeEnum(
  {
    Lead: 'Lead',
    Tag: 'Tag',
    Email: 'Email',
    Chat: 'Chat',
    Checkout: 'Checkout',
    PageView: 'PageView',
    Cart: 'Cart',
    PaymentFailedOrExpired: 'PaymentFailedOrExpired',
  },
  {
    $id: 'LeadActivitiesCategoriesSchema',
  },
)
