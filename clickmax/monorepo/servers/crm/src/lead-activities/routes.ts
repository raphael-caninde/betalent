import { tp } from '@clickmax/api-utils'
import { Nullable, Uuid } from '@clickmax/models/base'
import { TagsSchema } from '@clickmax/models/crm'
import { BuyerSchema, TrackingSchema, TransactionSchema } from '@clickmax/models/payments'
import { OfferSchema, ProductSchema } from '@clickmax/models/products'
import { Type } from '@sinclair/typebox'
import { LeadActivitiesCategoriesSchema, RegisteredLeadActivitySchema } from './models.js'

export const LeadActivitiesRoutes = tp(async (scope) => {
  scope.addSchema(LeadActivitiesCategoriesSchema)

  scope.get(
    '/leads/activities/:leadId',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'listLeadActivitiesByLeadId',
        params: Type.Object({ leadId: Uuid }),
        tags: ['LeadsActivities'],
        response: {
          '2xx': Type.Array(RegisteredLeadActivitySchema),
        },
      },
    },
    async function (req) {
      return await this.crmServices.leadsActivities.listActivitiesByLeadId(
        req.params.leadId,
        req.session.user.id,
      )
    },
  )

  scope.get(
    '/leads/:leadId/activities',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'listLeadActivitiesWithEntitiesByLeadId',
        params: Type.Object({ leadId: Uuid }),
        tags: ['LeadsActivities'],
        response: {
          '2xx': Type.Array(
            Type.Intersect([
              RegisteredLeadActivitySchema,
              Type.Object({
                translatedEventName: Type.String(),
              }),
              Type.Object({
                offer: Type.Optional(
                  Type.Partial(
                    Type.Composite([
                      OfferSchema,
                      Type.Object({ imageUrl: Type.Optional(Type.String()) }),
                    ]),
                  ),
                ),
                isOrderBump: Type.Boolean(),
                product: Type.Optional(Type.Partial(ProductSchema)),
                tag: Type.Optional(Type.Partial(TagsSchema)),
                buyer: Type.Optional(Type.Partial(BuyerSchema)),
                transaction: Type.Optional(Type.Partial(TransactionSchema)),
                page: Nullable(
                  Type.Partial(
                    Type.Object({
                      id: Uuid,
                      name: Type.String(),
                      funnelId: Type.Optional(Uuid),
                      projectId: Type.Optional(Nullable(Uuid)),
                      imageUrl: Type.Optional(Type.String()),
                    }),
                  ),
                ),
                funnel: Nullable(
                  Type.Partial(
                    Type.Object({
                      id: Uuid,
                      name: Type.String(),
                      projectId: Type.Optional(Nullable(Uuid)),
                      imageUrl: Type.Optional(Type.String()),
                    }),
                  ),
                ),
                message: Type.Optional(
                  Type.Partial(
                    Type.Object({
                      messageId: Uuid,
                      name: Nullable(Type.String()),
                      mode: Type.String(),
                      platform: Type.String(),
                      service: Type.String(),
                      emailSubject: Nullable(Type.String()),
                      senderEmailAddress: Nullable(Type.String()),
                      senderName: Nullable(Type.String()),
                    }),
                  ),
                ),
                tracking: Type.Optional(Type.Partial(TrackingSchema)),
              }),
            ]),
          ),
        },
      },
    },
    async function (req) {
      return await this.crmServices.leadsActivities.listActivitiesWithEntitiesByLeadId(
        req.params.leadId,
        req.session.user.id,
      )
    },
  )
})
