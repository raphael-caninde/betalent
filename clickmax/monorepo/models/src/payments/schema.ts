import { type Static, Type } from '@sinclair/typebox'
import type { Selectable } from 'kysely'
import {
  assertSchema,
  DateSchema,
  EmailSchema,
  MakeEnum,
  Nullable,
  StringEnum,
  Uuid,
} from '../base/schema.js'
import {
  AccountType,
  type AffiliateSplits,
  BankAccountType,
  type Buyers,
  CoproductionSplitStatus,
  type CoproductionSplits,
  type CustomCheckouts,
  type GatewayBuyerCards,
  type GatewayBuyers,
  type GatewayHealths,
  type GatewayRates,
  type GatewayRecurrences,
  type GatewaySellerBankAccounts,
  type GatewaySellers,
  type Gateways,
  type PlansSubscriptionChanges,
  PlansSubscriptionChangesStatus,
  PlansSubscriptionChangesType,
  type Recurrences,
  type Sellers,
  type Subscriptions,
  type Trackings,
  type TransactionHistories,
  type TransactionPosterioriSplits,
  type Transactions,
  TransactionType,
  WithdrawStatus,
  type Withdraws,
} from './types.js'

declare global {
  export namespace KyselyTypes {
    export type PaymentsSellerBusiness = Static<typeof PaymentsSellerBusinessSchema>
    export type PaymentsTelephone = Static<typeof PaymentsTelephoneSchema>
    export type PaymentsAddress = Static<typeof PaymentsAddressSchema>
    export type PaymentsBuyerConfig = Static<typeof PaymentsBuyerConfigSchema>
    export type PaymentsSellerBankAccount = Static<typeof PaymentsSellerBankAccountSchema>
    export type PaymentsTransactionHistoryPayload = Static<
      typeof PaymentsTransactionHistoryPayloadSchema
    >
    export type PaymentsTransactionDetails = Static<typeof PaymentsTransactionDetailsSchema>
    export type PaymentsCustomCheckoutConfigs = Static<typeof PaymentsCustomCheckoutConfigsSchema>
  }
}

// Esse tipo é de um JSON, logo a SSOT é esse schema
export const PaymentsCustomCheckoutConfigsSchema = Type.Object({
  opt: Type.Object({
    pageId: Type.String(),
  }),
  general: Type.Object({
    showCTA: Type.Boolean(),
    cta: Type.Object({
      fontFamily: Type.String(),
      fontSize: Type.String(),
      backgroundColor: Type.String(),
      textColor: Type.String(),
      borders: Type.String(),
    }),
    typography: Type.Object({
      fontFamily: Type.String(),
      fontWeight: Type.String(),
      fontSize: Type.String(),
      fontColor: Type.String(),
      letterSpacing: Type.String(),
      lineHeight: Type.String(),
      color: Type.String(),
      textTransform: Type.String(),
      textDecoration: Type.String(),
      textAlign: Type.String(),
      opacity: Type.String(),
      linkColor: Type.String(),
    }),
    dimensions: Type.Object({
      width: Type.String(),
      marginX: Type.String(),
    }),
    background: Type.Object({
      color: Type.String(),
    }),
    border: Type.Object({
      borderTop: Type.String(),
      borderLeft: Type.String(),
      borderRight: Type.String(),
      borderBottom: Type.String(),
      borderStyle: Type.String(),
      borderColor: Type.String(),
      borderWidth: Type.String(),
    }),
    borderRadius: Type.Object({
      topLeft: Type.String(),
      topRight: Type.String(),
      bottomLeft: Type.String(),
      bottomRight: Type.String(),
    }),
    shadow: Type.Object({
      shadowColor: Type.String(),
      shadowBlur: Type.String(),
      shadowStyle: Type.String(),
      shadowX: Type.String(),
      shadowY: Type.String(),
    }),
    inputs: Type.Object({
      typography: Type.Object({
        fontFamily: Type.String(),
        fontWeight: Type.String(),
        fontSize: Type.String(),
        fontColor: Type.String(),
        letterSpacing: Type.String(),
        colorPlaceholder: Type.String(),
      }),
      color: Type.Object({
        backgroundColor: Type.String(),
        backgroundActiveColor: Type.String(),
      }),
      border: Type.Object({
        borderTop: Type.String(),
        borderLeft: Type.String(),
        borderRight: Type.String(),
        borderBottom: Type.String(),
        borderStyle: Type.String(),
        borderColor: Type.String(),
        borderWidth: Type.String(),
      }),
      borderRadius: Type.Object({
        topLeft: Type.String(),
        topRight: Type.String(),
        bottomLeft: Type.String(),
        bottomRight: Type.String(),
      }),
    }),
  }),
  steps: Type.Object({
    preview: Type.String(),
    stepsLength: Type.Union([Type.Literal('1'), Type.Literal('2'), Type.Literal('3')]),
    showTerms: Type.Boolean(),
    textTerm: Type.String(),
    colorTerm: Type.String(),
    orientation: Type.Union([
      Type.Literal('horizontal'),
      Type.Literal('vertical'),
      Type.Literal('hidden'),
    ]),
    stepperStyle: Type.Union([
      Type.Literal('side-arrow'),
      Type.Literal('bottom-arrow'),
      Type.Literal('emphasis'),
      Type.Literal('no-arrow'),
    ]),
    title: Type.Object({
      step1: Type.String(),
      step2: Type.String(),
      step3: Type.String(),
      width: Type.String(),
      numberWidth: Type.String(),
    }),
    subtitle: Type.Object({
      show: Type.Boolean(),
      step1: Type.String(),
      step2: Type.String(),
      step3: Type.String(),
      width: Type.String(),
    }),
    color: Type.Object({
      state: Type.Union([Type.Literal('active'), Type.Literal('inactive')]),
      active: Type.Object({
        background: Type.String(),
        title: Type.String(),
        subtitle: Type.String(),
        backgroundNumber: Type.String(),
        number: Type.String(),
        arrow: Type.String(),
      }),
      inactive: Type.Object({
        background: Type.String(),
        title: Type.String(),
        subtitle: Type.String(),
        backgroundNumber: Type.String(),
        number: Type.String(),
        arrow: Type.String(),
      }),
    }),
    returnButton: Type.Object({
      color: Type.String(),
      fontSize: Type.String(),
      iconSize: Type.String(),
      fontFamily: Type.String(),
    }),
  }),
  product: Type.Object({
    id: Type.String(),
    style: Type.Union([Type.Literal('medium'), Type.Literal('small')]),
    showImage: Type.Boolean(),
    typography: Type.Object({
      fontFamily: Type.String(),
      fontSize: Type.String(),
      fontColor: Type.String(),
    }),
    price: Type.Object({
      baseColor: Type.String(),
      initBaseColor: Type.String(),
      valueColor: Type.String(),
    }),
    categoryTitle: Type.Object({
      show: Type.Boolean(),
      text: Type.String(),
    }),
    showOtoProduct: Type.Optional(Type.Boolean()),
  }),
  address: Type.Object({
    showAddress: Type.Boolean(),
    titleText: Type.String(),
  }),
  payments: Type.Object({
    showCreditCard: Type.Boolean(),
    showFlagsCreditCard: Type.Boolean(),
    showPreviewCreditCard: Type.Boolean(),
    showPix: Type.Boolean(),
    showTicket: Type.Boolean(),
    showTitle: Type.Boolean(),
    titleText: Type.String(),
  }),
  summary: Type.Object({
    showSummary: Type.Boolean(),
    summaryStyle: Type.Union([Type.Literal('open'), Type.Literal('summary')]),
    showCategoryTitle: Type.Boolean(),
    titleText: Type.String(),
  }),
  orderBump: Type.Object({
    ids: Type.Array(Type.String()),
    required: Type.Optional(Type.Array(Type.String())),
    showOrderBump: Type.Boolean(),
    cardStyle: Type.Union([Type.Literal('classic'), Type.Literal('modern')]),
    showImage: Type.Boolean(),
    showDescription: Type.Boolean(),
    descriptionOrderBump: Type.Array(Type.String()),
    headerDescription: Type.String(),
    backgroundColor: Type.String(),
    borderColor: Type.String(),
    backgroundColorItem: Type.Optional(Type.String()),
    borderColorItem: Type.Optional(Type.String()),
    typography: Type.Object({
      fontFamily: Type.String(),
      fontSize: Type.String(),
      titleColor: Type.String(),
      descriptionFontSize: Type.String(),
      descriptionColor: Type.String(),
    }),
    price: Type.Object({
      baseColor: Type.String(),
      initBaseColor: Type.String(),
      valueColor: Type.String(),
    }),
    showCategoryTitle: Type.Boolean(),
    categoryTitle: Type.String(),
  }),
  buttons: Type.Object({
    style: Type.Union([Type.Literal('square'), Type.Literal('rounded'), Type.Literal('circle')]),
    text: Type.Object({
      step1: Type.String(),
      step2: Type.String(),
      step3: Type.String(),
    }),
    downsell: Type.Object({
      show: Type.Boolean(),
      text: Type.String(),
      url: Type.String(),
    }),
    legalTerms: Type.Object({
      show: Type.Boolean(),
      text: Type.String(),
      fontFamily: Type.String(),
      fontSize: Type.String(),
      color: Type.String(),
      rounded: Type.String(),
    }),
    redirectOnFinish: Type.Object({
      show: Type.Boolean(),
      url: Type.String(),
    }),
    buttonStyle: Type.Object({
      state: Type.Union([Type.Literal('default'), Type.Literal('hover'), Type.Literal('pressed')]),
      default: Type.Object({
        backgroundColor: Type.String(),
        textColor: Type.String(),
        fontSize: Type.String(),
        fontFamily: Type.String(),
        fontWeight: Type.String(),
        letterSpacing: Type.String(),
        lineHeight: Type.String(),
        textTransform: Type.Union([
          Type.Literal('none'),
          Type.Literal('uppercase'),
          Type.Literal('lowercase'),
          Type.Literal('capitalize'),
        ]),
        textDecoration: Type.String(),
      }),
      hover: Type.Object({
        backgroundColor: Type.String(),
        textColor: Type.String(),
        fontSize: Type.String(),
        fontFamily: Type.String(),
        fontWeight: Type.String(),
        letterSpacing: Type.String(),
        lineHeight: Type.String(),
        textTransform: Type.String(),
        textDecoration: Type.String(),
      }),
      pressed: Type.Object({
        backgroundColor: Type.String(),
        textColor: Type.String(),
        fontSize: Type.String(),
        fontFamily: Type.String(),
        fontWeight: Type.String(),
        letterSpacing: Type.String(),
        lineHeight: Type.String(),
        textTransform: Type.String(),
        textDecoration: Type.String(),
      }),
    }),
    border: Type.Object({
      borderTop: Type.String(),
      borderLeft: Type.String(),
      borderRight: Type.String(),
      borderBottom: Type.String(),
      borderStyle: Type.String(),
      borderColor: Type.String(),
      borderWidth: Type.String(),
    }),
    borderRadius: Type.Object({
      topLeft: Type.String(),
      topRight: Type.String(),
      bottomLeft: Type.String(),
      bottomRight: Type.String(),
    }),
    textShadow: Type.Object({
      shadowColor: Type.String(),
      shadowBlur: Type.String(),
      shadowStyle: Type.String(),
      shadowX: Type.String(),
      shadowY: Type.String(),
    }),
    shadow: Type.Object({
      shadowColor: Type.String(),
      shadowBlur: Type.String(),
      shadowStyle: Type.String(),
      shadowX: Type.String(),
      shadowY: Type.String(),
    }),
  }),
  loader: Type.Object({
    titleText: Type.String(),
    buttonColor: Type.String(),
    colorText: Type.String(),
    iconColor: Type.String(),
    iconColor2: Type.String(),
  }),
})

// Esse tipo é de um JSON, logo a SSOT é esse schema
export const PaymentsTransactionHistoryPayloadSchema = Type.Object({
  name: Type.String(),
})

export const CommissionSchema = Type.Integer({ minimum: 1, maximum: 99 })

export const RateSchema = Type.Integer({ minimum: 0, maximum: 100 })

export const StringDateSchema = Type.String({
  minLength: 10,
  maxLength: 10,
  pattern: '^[0-9]{4}-[0-9]{2}-[0-9]{2}$',
})

assertSchema<typeof GatewaySchema, Selectable<Gateways>>(true)
export const GatewaySchema = Type.Object({
  id: Uuid,
  externalId: Nullable(Type.String()),
  name: Type.String(),
  logoUrl: Type.String(),
  rate: RateSchema,
  endpointUrl: Type.String(),
  isActive: Type.Boolean(),
  createdAt: DateSchema,
  updatedAt: DateSchema,
})

assertSchema<typeof GatewayHealthSchema, Selectable<GatewayHealths>>(true)
export const GatewayHealthSchema = Type.Object({
  id: Uuid,
  status: Type.String(),
  gatewayId: Uuid,
  createdAt: DateSchema,
})

assertSchema<typeof GatewayRateSchema, Selectable<GatewayRates>>(true)
export const GatewayRateSchema = Type.Object({
  id: Uuid,
  rate: RateSchema,
  start: DateSchema,
  end: DateSchema,
  gatewayId: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
})

assertSchema<typeof AccountTypeSchema, AccountType>(true)
export const AccountTypeSchema = MakeEnum(AccountType)

// Esse tipo é de um JSON, logo a SSOT é esse schema
export const PaymentsTelephoneSchema = Type.Object({
  countryCode: Type.String(),
  areaCode: Type.String(),
  number: Type.String(),
})

// Esse tipo é de um JSON, logo a SSOT é esse schema
export const PaymentsAddressSchema = Type.Object({
  street: Nullable(Type.String()),
  number: Nullable(Type.String()),
  complement: Nullable(Type.String()),
  neighborhood: Nullable(Type.String()),
  city: Nullable(Type.String()),
  state: Nullable(Type.String({ minLength: 2, maxLength: 2, pattern: '^[A-Z]{2}$' })),
  country: Nullable(Type.String({ minLength: 2, maxLength: 2, pattern: '^[A-Z]{2}$' })),
  zipCode: Nullable(Type.String({ minLength: 8, maxLength: 8, pattern: '^[0-9]{8}$' })),
  referencePoint: Nullable(Type.String()),
})

// Esse tipo é de um JSON, logo a SSOT é esse schema
export const PaymentsBuyerConfigSchema = Type.Object({
  access: Nullable(
    Type.Object({
      token: Type.Integer({ minimum: 100000, maximum: 999999 }),
      tries: Type.Integer({ minimum: 0, default: 0 }),
      expiresAt: DateSchema,
    }),
  ),
})

// Esse tipo é de um JSON, logo a SSOT é esse schema
export const PaymentsSellerBusinessSchema = Type.Object({
  name: Type.String({ minLength: 10 }),
  email: EmailSchema,
  telephone: PaymentsTelephoneSchema,
  document: Type.String({ minLength: 14, maxLength: 14, pattern: '^[0-9]{14}$' }),
  openingDate: StringDateSchema,
  address: PaymentsAddressSchema,
})

assertSchema<typeof BankAccountTypeSchema, BankAccountType>(true)
export const BankAccountTypeSchema = MakeEnum(BankAccountType)

// Esse tipo é de um JSON, logo a SSOT é esse schema
export const PaymentsSellerBankAccountSchema = Type.Object({
  bankCode: Type.String(),
  agency: Type.String(),
  agencyDigit: Type.String(),
  account: Type.String(),
  accountDigit: Type.String(),
  type: BankAccountTypeSchema,
})

assertSchema<typeof SellerSchema, Selectable<Sellers>>(true)
export const SellerSchema = Type.Object({
  id: Uuid,
  mcc: Type.Integer({ minimum: 0, maximum: 9999 }),
  accountType: AccountTypeSchema,
  firstName: Type.String({ minLength: 2 }),
  lastName: Type.String({ minLength: 2 }),
  email: EmailSchema,
  telephone: PaymentsTelephoneSchema,
  address: PaymentsAddressSchema,
  document: Type.String({ minLength: 11, maxLength: 11, pattern: '^[0-9]{11}$' }),
  revenue: Type.Integer({ minimum: 0 }),
  birthdate: StringDateSchema,
  business: Nullable(PaymentsSellerBusinessSchema),
  statementDescriptor: Type.String(),
  bankAccount: PaymentsSellerBankAccountSchema,
  profession: Nullable(Type.String()),
  ownerMonthlyIncome: Nullable(Type.Integer({ minimum: 0 })),
  automatedPayouts: Type.Boolean(),
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),
})

assertSchema<typeof GatewaySellerSchema, Selectable<GatewaySellers>>(true)
export const GatewaySellerSchema = Type.Object({
  id: Uuid,
  externalId: Type.String(),
  isActive: Type.Boolean(),
  antifraud: Type.Boolean(),
  rate: RateSchema,
  sellerId: Uuid,
  gatewayId: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),
})

assertSchema<typeof GatewaySellerBankAccountSchema, Selectable<GatewaySellerBankAccounts>>(true)
export const GatewaySellerBankAccountSchema = Type.Object({
  id: Uuid,
  externalId: Type.String(),
  gatewayId: Uuid,
  sellerId: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
})

assertSchema<typeof BuyerSchema, Selectable<Buyers>>(true)
export const BuyerSchema = Type.Object({
  id: Uuid,
  name: Type.String(),
  email: EmailSchema,
  document: Type.String({ minLength: 11, maxLength: 14, pattern: '^([0-9]{11}|[0-9]{14})$' }),
  telephone: PaymentsTelephoneSchema,
  address: PaymentsAddressSchema,
  config: PaymentsBuyerConfigSchema,
  visitors: Type.Array(Type.String()),
  leadId: Nullable(Uuid),
  createdAt: DateSchema,
  updatedAt: DateSchema,
})

assertSchema<typeof GatewayBuyerSchema, Selectable<GatewayBuyers>>(true)
export const GatewayBuyerSchema = Type.Object({
  id: Uuid,
  externalId: Type.String(),
  buyerId: Uuid,
  gatewayId: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
})

assertSchema<typeof GatewayBuyerCardSchema, Selectable<GatewayBuyerCards>>(true)
export const GatewayBuyerCardSchema = Type.Object({
  id: Uuid,
  externalId: Type.String(),
  holderName: Type.String(),
  brand: Type.String(),
  firstDigits: Type.String({ minLength: 2, maxLength: 6, pattern: '^[0-9]{2,6}$' }),
  lastDigits: Type.String({ minLength: 2, maxLength: 6, pattern: '^[0-9]{2,6}$' }),
  expirationMonth: Type.String({ minLength: 2, maxLength: 2, pattern: '^[0-9]{2}$' }),
  expirationYear: Type.String({ minLength: 4, maxLength: 4, pattern: '^[0-9]{4}$' }),
  isDefault: Type.Boolean(),
  gatewayBuyerId: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
})

assertSchema<typeof TransactionTypeSchema, TransactionType>(true)
export const TransactionTypeSchema = MakeEnum(TransactionType)

// Esse tipo é de um JSON, logo a SSOT é esse schema
export const PaymentsTransactionDetailsSchema = Type.Record(Type.String(), Type.Any())

assertSchema<typeof TransactionSchema, Selectable<Transactions>>(true)
export const TransactionSchema = Type.Object({
  id: Uuid,
  externalId: Type.String(),
  amount: Type.Integer({ minimum: 0 }),
  status: Type.String(),
  type: TransactionTypeSchema,
  installments: Nullable(Type.Integer({ minimum: 1, maximum: 12 })),
  details: Nullable(PaymentsTransactionDetailsSchema),
  orderBumpIds: Type.Array(Uuid),
  offerId: Uuid,
  gatewaySellerId: Uuid,
  gatewayBuyerId: Uuid,
  subscriptionId: Nullable(Uuid),
  gatewayBuyerCardId: Nullable(Uuid),
  trackingId: Nullable(Uuid),
  transactionsIds: Type.Array(Uuid, { default: [] }),
  createdAt: DateSchema,
  updatedAt: DateSchema,
})

assertSchema<typeof TransactionHistorySchema, Selectable<TransactionHistories>>(true)
export const TransactionHistorySchema = Type.Object({
  id: Uuid,
  status: Type.String(),
  payload: Nullable(PaymentsTransactionHistoryPayloadSchema),
  transactionId: Uuid,
  createdAt: DateSchema,
})

assertSchema<typeof WithdrawStatusSchema, WithdrawStatus>(true)
export const WithdrawStatusSchema = MakeEnum(WithdrawStatus)

assertSchema<typeof WithdrawSchema, Selectable<Withdraws>>(true)
export const WithdrawSchema = Type.Object({
  id: Uuid,
  amount: Type.Integer({ minimum: 0 }),
  status: WithdrawStatusSchema,
  reason: Nullable(Type.String()),
  isAutomatic: Type.Boolean(),
  externalId: Type.String(),
  gatewaySellerBankAccountId: Uuid,
  transferredAt: Nullable(DateSchema),
  createdAt: DateSchema,
  updatedAt: DateSchema,
})

assertSchema<typeof CustomCheckoutSchema, Selectable<CustomCheckouts>>(true)
export const CustomCheckoutSchema = Type.Object({
  id: Uuid,
  configs: PaymentsCustomCheckoutConfigsSchema,
  ownerId: Uuid,
  pageId: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
})

assertSchema<typeof RecurrencesSchema, Selectable<Recurrences>>(true)
export const RecurrencesSchema = Type.Object({
  id: Uuid,
  frequency: Type.String(),
  interval: Type.Integer({ minimum: 0 }),
  duration: Type.Integer({ minimum: 0 }),
  tolerancePeriod: Type.Integer({ minimum: 0 }),
  gracePeriod: Type.Integer({ minimum: 0 }),
  amount: Type.Integer({ minimum: 0 }),
  setupAmount: Type.Integer({ minimum: 0 }),
  offerId: Uuid,
  sellerId: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),
})

/**
 Possíveis valores de intervalo da recorrencia `RecurrencesSchema.properties.interval`

 1 - Mensal
 3 - Trimestral
 6 - Semestral
 12 - Anual
*/
export type IntervalRecurrenceSchema = Static<typeof IntervalRecurrenceSchema>
export const IntervalRecurrenceSchema = StringEnum(['1', '3', '6', '12'])

assertSchema<typeof GatewayRecurrencesSchema, Selectable<GatewayRecurrences>>(true)
export const GatewayRecurrencesSchema = Type.Object({
  id: Uuid,
  externalId: Type.String(),
  status: Type.String(),
  recurrenceId: Uuid,
  gatewayId: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
})

assertSchema<typeof SubscriptionsSchema, Selectable<Subscriptions>>(true)
export const SubscriptionsSchema = Type.Object({
  id: Uuid,
  externalId: Type.String(),
  status: Type.String(),
  reason: Nullable(Type.String()),
  gatewayRecurrenceId: Uuid,
  gatewayBuyerId: Uuid,
  gatewayBuyerCardId: Nullable(Uuid),
  trackingId: Nullable(Uuid),
  createdAt: DateSchema,
  updatedAt: DateSchema,
})

export type SubscriptionsStatusSchema = Static<typeof SubscriptionsStatusSchema>
export const SubscriptionsStatusSchema = StringEnum(['active', 'canceled'])

assertSchema<typeof CoproductionSplitStatusSchema, CoproductionSplitStatus>(true)
export const CoproductionSplitStatusSchema = MakeEnum(CoproductionSplitStatus)

assertSchema<typeof CoproductionSplitSchema, Selectable<CoproductionSplits>>(true)
export const CoproductionSplitSchema = Type.Object({
  id: Uuid,
  amount: Type.Integer({ minimum: 0 }),
  commission: CommissionSchema,
  status: CoproductionSplitStatusSchema,
  transactionId: Nullable(Uuid),
  gatewaySellerId: Uuid,
  subscriptionId: Nullable(Uuid),
  createdAt: DateSchema,
  updatedAt: DateSchema,
})

assertSchema<typeof TransactionPosterioriSplitSchema, Selectable<TransactionPosterioriSplits>>(true)
export const TransactionPosterioriSplitSchema = Type.Object({
  id: Uuid,
  percentage: Type.Number({ minimum: 0, maximum: 100 }),
  transactionId: Uuid,
  gatewaySellerId: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
})

assertSchema<typeof AffiliateSplitSchema, Selectable<AffiliateSplits>>(true)
export const AffiliateSplitSchema = Type.Object({
  id: Uuid,
  amount: Type.Integer({ minimum: 0 }),
  commission: CommissionSchema,
  gatewaySellerId: Uuid,
  transactionId: Nullable(Uuid),
  subscriptionId: Nullable(Uuid),
  createdAt: DateSchema,
  updatedAt: DateSchema,
})

assertSchema<typeof TrackingSchema, Selectable<Trackings>>(true)
export const TrackingSchema = Type.Object({
  id: Uuid,
  utmSource: Nullable(Type.String()),
  utmMedium: Nullable(Type.String()),
  utmCampaign: Nullable(Type.String()),
  utmTerm: Nullable(Type.String()),
  utmContent: Nullable(Type.String()),
  affiliationHash: Nullable(Type.String()),
  pageId: Nullable(Uuid),
  createdAt: DateSchema,
})

assertSchema<typeof PlansSubscriptionChangesTypeSchema, PlansSubscriptionChangesType>(true)
export const PlansSubscriptionChangesTypeSchema = MakeEnum(PlansSubscriptionChangesType)

assertSchema<typeof PlansSubscriptionChangesStatusSchema, PlansSubscriptionChangesStatus>(true)
export const PlansSubscriptionChangesStatusSchema = MakeEnum(PlansSubscriptionChangesStatus)

assertSchema<typeof PlansSubscriptionChangesSchema, Selectable<PlansSubscriptionChanges>>(true)
export const PlansSubscriptionChangesSchema = Type.Object({
  id: Uuid,
  ownerId: Uuid,
  subscriptionId: Uuid,
  type: PlansSubscriptionChangesTypeSchema,
  status: PlansSubscriptionChangesStatusSchema,
  reason: Nullable(Type.String()),
  scheduledExpirationDate: Nullable(DateSchema),
  canceledAt: Nullable(DateSchema),
  failedAt: Nullable(DateSchema),
  pausedAt: Nullable(DateSchema),
  errorMessage: Nullable(Type.String()),
  createdAt: DateSchema,
  updatedAt: DateSchema,
})
