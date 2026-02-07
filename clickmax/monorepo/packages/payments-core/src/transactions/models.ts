import { DateSchema, Nullable, StringEnum, Uuid } from '@clickmax/models/base'
import {
  BuyerSchema,
  TrackingSchema,
  TransactionSchema,
  TransactionTypeSchema,
} from '@clickmax/models/payments'
import { OfferCurrencySchema, ProductsOfferPaymentMethodSchema } from '@clickmax/models/products'
import { type Static, Type } from '@sinclair/typebox'

export type PaymentMethods = Static<typeof PaymentMethods>
export const PaymentMethods = ProductsOfferPaymentMethodSchema

export type PaymentMethodReceived = Static<typeof PaymentMethodReceived>
export const PaymentMethodReceived = Type.Union([
  Type.Object({
    type: Type.Literal('credit'),
    installments: Type.Integer({ minimum: 1, maximum: 12 }),
  }),
  Type.Object({
    type: Type.Literal('pix'),
  }),
  Type.Object({
    type: Type.Literal('boleto'),
  }),
])

export type CreateTransaction = Static<typeof CreateTransaction>
export const CreateTransaction = Type.Intersect([
  Type.Object({
    offerId: TransactionSchema.properties.offerId,
    gatewayId: Uuid,
    amount: TransactionSchema.properties.amount,
    sellerId: Uuid,
    gatewayBuyerId: Uuid,
    buyerExternalId: Type.String(),
    orderBumpIds: Type.Array(Type.String()),
    trackingId: Type.Optional(Uuid),
    linkCheckout: Type.Optional(Type.String()),
    transactionId: Type.Optional(Type.String()),
  }),
  Type.Union([
    Type.Object({
      type: Type.Literal('credit'),
      installments: Type.Integer({ minimum: 1, maximum: 12 }),
      cardId: Type.String(),
      cardExternalId: Type.String(),
    }),
    Type.Object({
      type: Type.Literal('pix'),
    }),
    Type.Object({
      type: Type.Literal('boleto'),
    }),
  ]),
])

export type TransactionStatus = Static<typeof TransactionStatus>
export const TransactionStatus = Type.Union([
  Type.Literal('pending'),
  Type.Literal('paid'),
  Type.Literal('canceled'),
  Type.Literal('refunded'),
  Type.Literal('chargedBack'),
  Type.Literal('dispute'),
  Type.Literal('failed'),
])

export type getTransactionResponse = Static<typeof getTransactionResponse>
export const getTransactionResponse = Type.Intersect([
  Type.Object({
    id: Uuid,
    value: Type.Integer({ minimum: 0 }),
    clickmaxFee: Type.Integer({ minimum: 0 }),
    status: TransactionStatus,
    product: Type.String(),
    subscriptionId: Type.Union([Type.String(), Type.Null()]),
    orderBumps: Type.Array(Type.String()),
    history: Type.Array(
      Type.Object({
        status: TransactionStatus,
        createdAt: DateSchema,
      }),
    ),
    buyer: Type.Object({
      name: BuyerSchema.properties.name,
      email: BuyerSchema.properties.email,
      document: BuyerSchema.properties.document,
      address: BuyerSchema.properties.address,
      telephone: BuyerSchema.properties.telephone,
    }),
    utm: Type.Object({
      source: Type.Optional(Type.String()),
      medium: Type.Optional(Type.String()),
      campaign: Type.Optional(Type.String()),
      content: Type.Optional(Type.String()),
      term: Type.Optional(Type.String()),
    }),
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
  }),
  Type.Union([
    Type.Object({
      type: Type.Literal('credit'),
      installments: Type.Integer({ minimum: 1, maximum: 12 }),
      installmentValue: Type.Integer({ minimum: 0 }),
    }),
    Type.Object({
      type: Type.Literal('pix'),
    }),
    Type.Object({
      type: Type.Literal('boleto'),
    }),
  ]),
])

const StatsSchema = Type.Object({
  value: Type.Number(),
  percentage: Type.Number(),
  difference: Type.Number(),
  lastValue: Type.Number(),
})

export type InitialValues = Static<typeof InitialValuesSchema>
const InitialValuesSchema = Type.Object({
  sales: StatsSchema,
  canceled: StatsSchema,
  earnings: StatsSchema,
  byStatus: Type.Object({
    all: StatsSchema,
    active: StatsSchema,
    canceledSubscription: StatsSchema,
    paid: StatsSchema,
    pending: StatsSchema,
    chargedBack: StatsSchema,
    canceled: StatsSchema,
    refunded: StatsSchema,
    dispute: StatsSchema,
    failed: StatsSchema,
  }),
})

const AppStatsSchema = Nullable(
  Type.Object({
    value: Type.Number(),
    difference: Type.Number(),
  }),
)

export type AppInitialValues = Static<typeof AppInitialValuesSchema>
export const AppInitialValuesSchema = Type.Object({
  quantity: AppStatsSchema,
  earnings: AppStatsSchema,
  byStatus: Type.Object({
    all: AppStatsSchema,
    active: AppStatsSchema,
    canceledSubscription: AppStatsSchema,
    paid: AppStatsSchema,
    pending: AppStatsSchema,
    chargedBack: AppStatsSchema,
    canceled: AppStatsSchema,
    refunded: AppStatsSchema,
    dispute: AppStatsSchema,
    failed: AppStatsSchema,
  }),
})

export type listUserTransactionsResponse = Static<typeof listUserTransactionsResponse>
export const listUserTransactionsResponse = Type.Object({
  transactions: Type.Array(
    Type.Object({
      externalId: Type.String(),
      createdAt: DateSchema,
      planName: Type.String(),
      amount: Type.Number(),
      type: TransactionTypeSchema,
      status: Type.String(),
    }),
  ),
  totalDebt: Type.Number(),
})

export type getUserTransactionsDebtResponse = Static<typeof getUserTransactionsDebtResponse>
export const getUserTransactionsDebtResponse = Type.Object({
  transactionsIds: Type.Array(Type.String()),
  totalDebt: Type.Number(),
})

export type warrantyStatus = Static<typeof warrantyStatus>
export const warrantyStatus = StringEnum(['expired', 'active'])

export type getSaleDetailsResponse = Static<typeof getSaleDetailsResponse>
export const getSaleDetailsResponse = Type.Object({
  code: Uuid,
  shortenCode: Type.String(),
  status: TransactionStatus,
  details: Type.Object({
    currency: OfferCurrencySchema,
    createdAt: DateSchema,
    approvedAt: Type.Optional(DateSchema),
    cancelledAt: Type.Optional(DateSchema),
  }),
  product: Type.Object({
    name: Type.String(),
    offer: Type.String(),
    price: Type.Number({ minimum: 0 }),
    offerTypeIsRecurrent: Type.Boolean(),
    approvalDate: Type.Optional(DateSchema),
    lastPaymentDate: Type.Optional(DateSchema),
    dueDay: Type.Optional(Type.Integer({ minimum: 1 })),
    producer: Type.String(),
  }),
  payment: Type.Object({
    method: TransactionSchema.properties.type,
    offerPrice: Type.Number({ minimum: 0 }),
    installments: Type.Optional(Type.Integer({ minimum: 0 })),
    installmentValue: Type.Optional(Type.Number({ minimum: 0 })),
    interest: Type.Number({ minimum: 0 }),
    totalPaidByBuyer: Type.Number({ minimum: 0 }),
    baseValueForCommission: Type.Number({ minimum: 0 }),
    clickmaxFee: Type.Number({ minimum: 0 }),
    extraServices: Type.Optional(Type.Number({ minimum: 0 })),
    membershipFee: Type.Number({ minimum: 0 }),
    yourCommission: Type.Number({ minimum: 0 }),
    mainOfferNetValue: Type.Number({ minimum: 0 }),
    orderBumps: Type.Array(
      Type.Object({
        id: Uuid,
        name: Type.String(),
        value: Type.Number({ minimum: 0 }),
        percentage: Type.Number({ minimum: 0, maximum: 100 }),
        netValue: Type.Number({ minimum: 0 }),
      }),
    ),
  }),
  warranty: Type.Optional(
    Type.Object({
      approvalDate: DateSchema,
      warrantyPeriodDays: Type.Integer({ minimum: 0 }),
      warrantyStatus,
    }),
  ),
  gateway: Type.String(),
})

export type getDetailsBuyerSaleResponse = Static<typeof getDetailsBuyerSaleResponse>
export const getDetailsBuyerSaleResponse = Type.Object({
  buyer: Type.Object({
    name: BuyerSchema.properties.name,
    email: BuyerSchema.properties.email,
    document: BuyerSchema.properties.document,
    leadId: BuyerSchema.properties.leadId,
    telephone: BuyerSchema.properties.telephone,
  }),
  address: BuyerSchema.properties.address,
})

export type getDetailsUtmsSaleResponse = Static<typeof getDetailsUtmsSaleResponse>
export const getDetailsUtmsSaleResponse = Type.Object({
  utms: Type.Object({
    utmSource: Type.Optional(TrackingSchema.properties.utmSource),
    utmMedium: Type.Optional(TrackingSchema.properties.utmMedium),
    utmCampaign: Type.Optional(TrackingSchema.properties.utmCampaign),
    utmTerm: Type.Optional(TrackingSchema.properties.utmTerm),
    utmContent: Type.Optional(TrackingSchema.properties.utmContent),
  }),
})
