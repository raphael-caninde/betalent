import { PaginateInputSchema, PaginateOutputSchema } from '@clickmax/models/base/paginate'
import { DateSchema, Nullable, StringEnum, Uuid } from '@clickmax/models/base/schema'
import { LeadStatusSchema } from '@clickmax/models/crm'
import {
  IntervalRecurrenceSchema,
  SubscriptionsStatusSchema,
  TransactionSchema,
  TransactionTypeSchema,
} from '@clickmax/models/payments/schema'
import { OfferCurrencySchema } from '@clickmax/models/products'
import { type Static, Type } from '@sinclair/typebox'
import { AppInitialValuesSchema, TransactionStatus } from '../transactions/models.js'

export type DashboardQuerystring = Static<typeof DashboardQuerystring>
export const DashboardQuerystring = Type.Object({
  // FIXME: https://github.com/anymaniax/orval/issues/884
  // range: Type.Enum({
  //   30Days: '30Days',
  // }),

  productId: Type.Optional(Uuid),
  client: Type.Optional(Type.String()),
  status: Type.Optional(
    Type.Enum({
      all: 'all',
      pending: 'pending',
      paid: 'paid',
      canceled: 'canceled',
      refunded: 'refunded',
      chargedBack: 'chargedBack',
      dispute: 'dispute',
      failed: 'failed',
    }),
  ),
  range: Type.Enum({
    month: 'month',
    twoWeeks: 'twoWeeks',
    oneWeek: 'oneWeek',
    yesterday: 'yesterday',
    today: 'today',
    all: 'all',
  }),
  projectId: Type.Optional(Uuid),
})

export type AppDashboardQuerystring = Static<typeof AppDashboardQuerystring>
export const AppDashboardQuerystring = Type.Object({
  status: Type.Optional(
    Type.Enum({
      all: 'all',
      pending: 'pending',
      paid: 'paid',
      canceled: 'canceled',
      refunded: 'refunded',
      chargedBack: 'chargedBack',
      dispute: 'dispute',
      failed: 'failed',
    }),
  ),
  range: Type.Optional(
    Type.Enum({
      '30days': '30days',
      '60days': '60days',
      '90days': '90days',
    }),
  ),
})

const CardSchema = Type.Object({
  value: Type.Integer({ minimum: 0 }),
  lastValue: Type.Integer({ minimum: 0 }),
  percentage: Type.Integer({ minimum: -100, maximum: 100 }),
})

export type DashboardResponse = Static<typeof DashboardResponse>
export const DashboardResponse = Type.Object({
  sales: CardSchema,
  canceled: CardSchema,
  earnings: CardSchema,
  balance: Type.Integer({ minimum: 0 }),
  accountBalance: Type.Integer({ minimum: 0 }),
  byStatus: Type.Object({
    all: CardSchema,
    paid: CardSchema,
    pending: CardSchema,
    chargedBack: CardSchema,
    canceled: CardSchema,
    refunded: CardSchema,
    dispute: CardSchema,
    active: CardSchema,
    canceledSubscription: CardSchema,
    failed: CardSchema,
  }),
})

export type AppDashboardResponse = Static<typeof DashboardResponse>
export const AppDashboardResponse = Type.Object({
  chart: Type.Array(
    Type.Object({
      day: Type.Integer({ minimum: 1 }),
      date: Type.String(),
      earnings: Type.Integer({ minimum: 0 }),
      quantity: Type.Integer({ minimum: 0 }),
    }),
  ),
  globalInfo: AppInitialValuesSchema,
})

export type DashboardListQuerystring = Static<typeof DashboardListQuerystring>
export const DashboardListQuerystring = PaginateInputSchema({
  productId: DashboardQuerystring.properties.productId,
  client: DashboardQuerystring.properties.client,
  status: DashboardQuerystring.properties.status,
  subscriptionId: Type.Optional(Uuid),
  range: DashboardQuerystring.properties.range,
  projectId: DashboardQuerystring.properties.projectId,
  column: Type.Optional(Type.String()),
  order: Type.Optional(Type.String()),
})

export type DashboardListResponse = Static<typeof DashboardListResponse>
export const DashboardListResponse = PaginateOutputSchema(
  Type.Object({
    id: Uuid,
    name: Type.String(),
    email: Type.String(),
    status: Type.String(),
    product: Type.String(),
    type: TransactionTypeSchema,
    installments: Type.Optional(Type.Integer({ minimum: 1, maximum: 12 })),
    installmentValue: Type.Optional(Type.Integer({ minimum: 0 })),
    value: Type.Integer(),
    subscriptionId: Type.Union([Type.String(), Type.Null()]),
    utm: Type.Optional(Type.String()),
    createdAt: DateSchema,
    orderBumps: Type.Array(Type.String()),
    gateway: Type.String(),
    affiliation: Type.Optional(
      Type.Object({
        firstName: Type.String(),
        lastName: Type.String(),
        email: Type.String(),
        amount: Type.Integer({ minimum: 0 }),
      }),
    ),
    coproductions: Type.Array(
      Type.Object({
        firstName: Type.String(),
        lastName: Type.String(),
        email: Type.String(),
        amount: Type.Integer({ minimum: 0 }),
      }),
    ),
    clickmaxFee: Type.Integer({ minimum: 0 }),
  }),
)

export type DashboardSubscriptionsListResponse = Static<typeof DashboardSubscriptionsListResponse>
export const DashboardSubscriptionsListResponse = PaginateOutputSchema(
  Type.Object({
    id: Uuid,
    name: Type.String(),
    email: Type.String(),
    status: Type.String(),
    product: Type.String(),
    value: Type.Integer(),
    nextDueDate: DateSchema,
    offerId: Uuid,
    createdAt: DateSchema,
    gateway: Type.String(),
    affiliation: Type.Array(
      Type.Object({
        amount: Type.Integer({ minimum: 0 }),
      }),
    ),
    coproductions: Type.Array(
      Type.Object({
        amount: Type.Integer({ minimum: 0 }),
      }),
    ),
    clickmaxFee: Type.Integer({ minimum: 0 }),
  }),
)

export type DashboardListAffiliateQuerystring = Static<typeof DashboardListAffiliateQuerystring>
export const DashboardListAffiliateQuerystring = PaginateInputSchema({
  range: DashboardQuerystring.properties.range,
  projectId: DashboardQuerystring.properties.projectId,
  productId: DashboardQuerystring.properties.productId,
  client: DashboardQuerystring.properties.client,
  status: DashboardQuerystring.properties.status,
  column: Type.Optional(Type.String()),
  order: Type.Optional(Type.String()),
})

export type DashboardListAffiliateResponse = Static<typeof DashboardListAffiliateResponse>
export const DashboardListAffiliateResponse = PaginateOutputSchema(
  Type.Object({
    id: Uuid,
    name: Type.String(),
    email: Type.String(),
    status: Type.String(),
    affiliateValue: Type.Integer(),
    product: Type.String(),
    type: TransactionTypeSchema,
    value: Type.Integer(),
    subscriptionId: Type.Optional(Type.String()),
    utm: Type.Optional(Type.String()),
    createdAt: DateSchema,
    clickmaxFee: Type.Integer({ minimum: 0 }),
  }),
)

export type getDashboardFilters = Static<typeof getDashboardFilters>
export const getDashboardFilters = Type.Object({
  products: Type.Array(
    Type.Object({
      id: Uuid,
      name: Type.String(),
    }),
  ),
  status: Type.Array(
    Type.Object({
      id: Type.String(),
      name: Type.String(),
    }),
  ),
})

export type DashboardMySalesQuerystring = Static<typeof DashboardMySalesQuerystring>
export const DashboardMySalesQuerystring = PaginateInputSchema({
  transactionId: Type.Optional(Uuid),
  transactionShortenId: Type.Optional(Type.String()),

  numberOfPurchases: Type.Optional(
    Type.Object({
      min: Type.Optional(Type.Integer({ minimum: 0 })),
      max: Type.Optional(Type.Integer({ minimum: 0 })),
    }),
  ),
  valueOfLastPurchase: Type.Optional(
    Type.Object({
      min: Type.Optional(Type.Integer({ minimum: 0 })),
      max: Type.Optional(Type.Integer({ minimum: 0 })),
    }),
  ),
  averageTicket: Type.Optional(
    Type.Object({
      min: Type.Optional(Type.Integer({ minimum: 0 })),
      max: Type.Optional(Type.Integer({ minimum: 0 })),
    }),
  ),
  lifeTimeValue: Type.Optional(
    Type.Object({
      min: Type.Optional(Type.Integer({ minimum: 0 })),
      max: Type.Optional(Type.Integer({ minimum: 0 })),
    }),
  ),
  transactionPaidPeriod: Type.Optional(
    Type.Object({
      from: Type.Optional(DateSchema),
      to: Type.Optional(DateSchema),
    }),
  ),
  transactionPeriod: Type.Optional(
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
  lastBuyPeriod: Type.Optional(
    Type.Object({
      from: Type.Optional(DateSchema),
      to: Type.Optional(DateSchema),
    }),
  ),
  productName: Type.Optional(Type.String()),
  subscriptionStatus: Type.Optional(Type.Array(SubscriptionsStatusSchema)),
  contactStatus: Type.Optional(LeadStatusSchema),
  subscriptionPlan: Type.Optional(Type.Array(IntervalRecurrenceSchema)),
  contactName: Type.Optional(Type.String()),
  contactEmail: Type.Optional(Type.String()),
  contactDocument: Type.Optional(Type.String()),
  contactTags: Type.Optional(Type.Array(Uuid)),
  transactionStatus: Type.Optional(Type.Array(TransactionStatus)),
  column: Type.Optional(Type.String()),
  order: Type.Optional(StringEnum(['desc', 'asc'])),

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
  currency: Type.Optional(Type.Array(OfferCurrencySchema)),
  transactionType: Type.Optional(Type.Array(TransactionTypeSchema)),
})

export type DashboardMySalesExportCsv = Static<typeof DashboardMySalesExportCsv>
export const DashboardMySalesExportCsv = Type.Omit(DashboardMySalesQuerystring, ['page', 'perPage'])

export type DashboardMySalesResponse = Static<typeof DashboardMySalesResponse>
export const DashboardMySalesResponse = Type.Composite([
  PaginateOutputSchema(
    Type.Object({
      shortenCode: Type.String(),
      code: Uuid,
      offer: Type.String(),
      buyer: Type.Object({
        name: Type.String(),
        email: Type.String(),
        telephone: Nullable(Type.String()),
        document: Nullable(Type.String()),
        address: Nullable(
          Type.Object({
            number: Nullable(Type.String()),
            street: Nullable(Type.String()),
            complement: Nullable(Type.String()),
            neighborhood: Nullable(Type.String()),
            city: Nullable(Type.String()),
            state: Nullable(Type.String()),
            country: Nullable(Type.String()),
            zipCode: Nullable(Type.String()),
            referencePoint: Nullable(Type.String()),
          }),
        ),
      }),
      createdAt: DateSchema,
      offerTypeIsRecurrent: Type.Boolean(),
      saleValue: Type.Integer({ minimum: 0 }),
      mainOfferNetValue: Type.Integer({ minimum: 0 }),
      commission: Type.Integer({ minimum: 0 }),
      paymentMethod: TransactionSchema.properties.type,
      status: TransactionStatus,
      utms: Type.Object({
        utmSource: Type.Optional(Type.String()),
        utmMedium: Type.Optional(Type.String()),
        utmCampaign: Type.Optional(Type.String()),
        utmContent: Type.Optional(Type.String()),
        utmTerm: Type.Optional(Type.String()),
      }),
      gateway: Type.String(),
      orderBumps: Type.Optional(
        Type.Array(
          Type.Object({
            id: Uuid,
            name: Type.String(),
            value: Type.Integer({ minimum: 0 }),
            netValue: Type.Integer({ minimum: 0 }),
            percentage: Type.Integer({ minimum: 0, maximum: 100 }),
          }),
        ),
      ),
    }),
  ),
  Type.Object({
    aggregations: Type.Object({
      totalSales: Type.Number({ minimum: 0 }),
      totalNumberOfSales: Type.Integer({ minimum: 0 }),
      comissions: Type.Number({ minimum: 0 }),
      totalSalesNetValue: Type.Number({ minimum: 0 }),
      totalInterestValue: Type.Number({ minimum: 0 }),
      totalOrderBumps: Type.Optional(
        Type.Object({
          value: Type.Number({ minimum: 0 }),
          netValue: Type.Number({ minimum: 0 }),
          percentage: Type.Number({ minimum: 0, maximum: 100 }),
        }),
      ),
    }),
  }),
])
