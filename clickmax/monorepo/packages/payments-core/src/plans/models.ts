import { Nullable, Uuid } from '@clickmax/models/base'
import { type Static, Type } from '@sinclair/typebox'

export type PauseOrCancelSubscriptionSchema = Static<typeof PauseOrCancelSubscriptionSchema>
export const PauseOrCancelSubscriptionSchema = Type.Object({
  subscriptionId: Uuid,
  reason: Nullable(Type.String()),
})

export type CancelSubscriptionPreviewSchema = Static<typeof CancelSubscriptionPreviewSchema>
export const CancelSubscriptionPreviewSchema = Type.Object({
  leadsCount: Type.Number(),
  domainsCount: Type.Number(),
  funnelsCount: Type.Number(),
  projectsCount: Type.Number(),
  pagesCount: Type.Number(),
  flowsCount: Type.Number(),
})
