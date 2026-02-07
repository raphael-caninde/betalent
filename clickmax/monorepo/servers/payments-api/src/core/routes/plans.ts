import { tp } from '@clickmax/api-utils'
import { DateSchema } from '@clickmax/models/base'
import { PlansSubscriptionChangesSchema } from '@clickmax/models/payments'
import {
  CancelSubscriptionPreviewSchema,
  PauseOrCancelSubscriptionSchema,
} from '@clickmax/payments-core'
import { Type } from '@sinclair/typebox'

export const PlansRoutes = tp(async (scope) => {
  scope.get(
    '/plans/list-cancel-or-pause-requests',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Plans'],
        operationId: 'plansListCancelOrPauseRequests',
        response: {
          '2xx': Type.Array(PlansSubscriptionChangesSchema),
        },
      },
    },
    async function (req) {
      return this.paymentsServices.plans.getOngoingPlansSubscriptionChanges(req.session.user.id)
    },
  )

  scope.get(
    '/plans/cancel-preview',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Plans'],
        operationId: 'plansSubscriptionPreview',
        response: {
          '2xx': CancelSubscriptionPreviewSchema,
        },
      },
    },
    async function (req) {
      return this.paymentsServices.plans.getCancelSubscriptionPreviewData(req.session.user.id)
    },
  )

  scope.post(
    '/plans/cancel',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Plans'],
        operationId: 'plansSubscriptionCancel',
        body: PauseOrCancelSubscriptionSchema,
        response: {
          '2xx': Type.Object({
            scheduledExpirationDate: DateSchema,
          }),
        },
      },
    },
    async function (req) {
      return this.paymentsServices.plans.cancelOwnerSubscription(req.body, req.session.user.id)
    },
  )

  scope.post(
    '/plans/pause',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Plans'],
        operationId: 'plansSubscriptionPause',
        body: PauseOrCancelSubscriptionSchema,
      },
    },
    async function (req) {
      return this.paymentsServices.plans.pauseOwnerSubscription(req.body, req.session.user.id)
    },
  )
})
