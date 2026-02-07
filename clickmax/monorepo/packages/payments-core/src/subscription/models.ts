import {
  DateSchema,
  Nullable,
  PaginateInputSchema,
  PaginateOutputSchema,
  StringEnum,
  Uuid,
} from '@clickmax/models/base'
import { LeadStatusSchema } from '@clickmax/models/crm'
import {
  BuyerSchema,
  IntervalRecurrenceSchema,
  RecurrencesSchema,
  SubscriptionsStatusSchema,
  TransactionTypeSchema,
} from '@clickmax/models/payments'
import { OfferCurrencySchema } from '@clickmax/models/products'
import { type Static, Type } from '@sinclair/typebox'
import { TransactionStatus } from '../transactions/models.js'

export type FirstOrCreateRecurrence = Static<typeof FirstOrCreateRecurrence>
export const FirstOrCreateRecurrence = Type.Object({
  frequency: RecurrencesSchema.properties.frequency,
  interval: RecurrencesSchema.properties.interval,
  duration: RecurrencesSchema.properties.duration,
  tolerancePeriod: RecurrencesSchema.properties.tolerancePeriod,
  gracePeriod: RecurrencesSchema.properties.gracePeriod,
  amount: RecurrencesSchema.properties.amount,
  setupAmount: RecurrencesSchema.properties.setupAmount,
  sellerId: RecurrencesSchema.properties.sellerId,
  offerId: RecurrencesSchema.properties.offerId,
})

export type SubscriptionStatus = Static<typeof SubscriptionStatus>
export const SubscriptionStatus = Type.Union([Type.Literal('active'), Type.Literal('canceled')])

export type GetSubscriptionDetails = Static<typeof GetSubscriptionDetails>
export const GetSubscriptionDetails = Type.Object({
  subscription: Type.Object({
    id: Uuid,
    shortenCode: Type.String(),
    plan: Type.String(),
    price: Type.Number(),
    frequency: Type.String(),
    ltv: Type.Number(),
    purchasesCount: Type.Number(),
    status: Type.String(),
    activationDate: DateSchema,
    dueDay: Type.Number(),
    lastPurchase: Nullable(DateSchema),
    nextPurchase: DateSchema,
    cancelledAt: Nullable(DateSchema),
  }),
  buyer: Type.Object({
    leadId: BuyerSchema.properties.leadId,
    name: BuyerSchema.properties.name,
    email: BuyerSchema.properties.email,
    telephone: BuyerSchema.properties.telephone,
    document: BuyerSchema.properties.document,
    birthDate: Nullable(DateSchema),
  }),
  purchases: Type.Array(
    Type.Object({
      code: Type.String(),
      shortenCode: Type.String(),
      offer: Type.String(),
      createdAt: DateSchema,
      value: Type.Number(),
      commission: Type.Number(),
      method: Type.String(),
      status: Type.String(),
    }),
  ),
})

export type RecreateTransaction = Static<typeof RecreateTransaction>
export const RecreateTransaction = Type.Object({
  transactionId: Type.String(),
})

export type GetOrCreateLeadSchema = Static<typeof GetOrCreateLeadSchema>
export const GetOrCreateLeadSchema = Type.Object({
  ownerId: Uuid,
  email: Type.String(),
  visitorId: Type.Optional(Type.String()),
  projectId: Type.Optional(Type.String()),
  pageId: Type.Optional(Type.String()),
  fullName: Type.Optional(Type.String()),
  telephone: Type.Optional(
    Type.Object({
      countryCode: Type.Optional(Type.String()),
      areaCode: Type.Optional(Type.String()),
      number: Type.Optional(Type.String()),
    }),
  ),
  utmSource: Type.Optional(Type.String()),
  utmMedium: Type.Optional(Type.String()),
  utmCampaign: Type.Optional(Type.String()),
  utmTerm: Type.Optional(Type.String()),
  utmContent: Type.Optional(Type.String()),
  buyerId: Type.Optional(Type.String()),
})

export type GetSubscriptionsSchema = Static<typeof GetSubscriptionsSchema>
export const GetSubscriptionsSchema = Type.Composite([
  PaginateOutputSchema(
    Type.Object({
      id: Uuid,
      status: Type.String(),
      subscriber: Type.Object({
        name: Type.String(),
        email: Type.String(),
        address: BuyerSchema.properties.address,
        telephone: Nullable(Type.String()),
      }),
      code: Type.String(),
      plan: Type.String(),
      activationDate: DateSchema,
      frequency: RecurrencesSchema.properties.frequency,
      price: Type.Number(),
      purchaseCount: Type.Number(),
      lastPurchase: Nullable(DateSchema),
    }),
  ),
  Type.Object({
    totalValueSubscriptions: Type.Number(),
    totalSubscriptions: Type.Number(),
    totalValueDueSubscriptions: Type.Number(),
    totalDueSubscriptions: Type.Number(),
    totalValueCancelledSubscriptions: Type.Number(),
    totalCancelledSubscriptions: Type.Number(),
  }),
])

const GetSubscriptionsFilter = Type.Object({
  transactionId: Type.Optional(Uuid),
  transactionShortenId: Type.Optional(Type.String()),

  contactName: Type.Optional(Type.String()),
  contactEmail: Type.Optional(Type.String()),
  contactDocument: Type.Optional(Type.String()),
  offerName: Type.Optional(Type.String()),
  membershipPeriod: Type.Optional(
    Type.Object({
      from: Type.Optional(DateSchema),
      to: Type.Optional(DateSchema),
    }),
  ),
  lastBuyPeriod: Type.Optional(
    Type.Object({
      from: Type.Optional(DateSchema),
      to: Type.Optional(DateSchema),
    }),
  ),
  transactionCreatedPeriod: Type.Optional(
    Type.Object({
      from: Type.Optional(DateSchema),
      to: Type.Optional(DateSchema),
    }),
  ),
  transactionPaidPeriod: Type.Optional(
    Type.Object({
      from: Type.Optional(DateSchema),
      to: Type.Optional(DateSchema),
    }),
  ),
  subscriptionCreatedPeriod: Type.Optional(
    Type.Object({
      from: Type.Optional(DateSchema),
      to: Type.Optional(DateSchema),
    }),
  ),
  numberOfPurchases: Type.Optional(
    Type.Object({
      min: Type.Optional(Type.Number({ minimum: 0 })),
      max: Type.Optional(Type.Number({ minimum: 0 })),
    }),
  ),
  valueOfLastPurchase: Type.Optional(
    Type.Object({
      min: Type.Optional(Type.Number({ minimum: 0 })),
      max: Type.Optional(Type.Number({ minimum: 0 })),
    }),
  ),
  averageTicket: Type.Optional(
    Type.Object({
      min: Type.Optional(Type.Number({ minimum: 0 })),
      max: Type.Optional(Type.Number({ minimum: 0 })),
    }),
  ),
  lifeTimeValue: Type.Optional(
    Type.Object({
      min: Type.Optional(Type.Number({ minimum: 0 })),
      max: Type.Optional(Type.Number({ minimum: 0 })),
    }),
  ),
  subscriptionStatus: Type.Optional(Type.Array(SubscriptionsStatusSchema)),
  transactionStatus: Type.Optional(Type.Array(TransactionStatus)),
  subscriptionPlan: Type.Optional(Type.Array(IntervalRecurrenceSchema)),
  contactStatus: Type.Optional(Type.Array(LeadStatusSchema)),
  contactTags: Type.Optional(Type.Array(Uuid)),

  utmSource: Type.Optional(Type.Array(Type.String())),
  utmMedium: Type.Optional(Type.Array(Type.String())),
  utmCampaign: Type.Optional(Type.Array(Type.String())),
  utmContent: Type.Optional(Type.Array(Type.String())),
  utmTerm: Type.Optional(Type.Array(Type.String())),

  projectIds: Type.Optional(Type.Array(Uuid)),
  offerIds: Type.Optional(Type.Array(Uuid)),
  productIds: Type.Optional(Type.Array(Uuid)),

  transactionRecurrence: Type.Optional(
    Type.Union([Type.Literal('OneTime'), Type.Literal('Recurrent')]),
  ),
  transactionType: Type.Optional(Type.Array(TransactionTypeSchema)),
  currency: Type.Optional(Type.Array(OfferCurrencySchema)),
})

export type GetSubscriptionsQuerystring = Static<typeof GetSubscriptionsQuerystring>
export const GetSubscriptionsQuerystring = PaginateInputSchema(GetSubscriptionsFilter.properties)

export type SubscriptionsExportCsv = Static<typeof SubscriptionsExportCsv>
export const SubscriptionsExportCsv = GetSubscriptionsFilter

export type SuggestionResponseSchema = Static<typeof SuggestionResponseSchema>
export const SuggestionResponseSchema = Type.Array(
  Type.Object({
    subscriptionId: Type.Optional(Uuid),
    name: Type.Optional(Type.String()),
    email: Type.Optional(Type.String()),
    document: Type.Optional(Type.String()),
    offerName: Type.Optional(Type.String()),
  }),
)

export type SuggestionQuerySchema = Static<typeof SuggestionQuerySchema>
export const SuggestionQuerySchema = Type.Object({
  field: StringEnum(['Buyers.name', 'Buyers.email', 'Buyers.document', 'offerName']),
  searchText: Type.String(),
})
