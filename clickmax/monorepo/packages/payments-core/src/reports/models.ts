import { DateSchema } from '@clickmax/models/base'
import { type Static, Type } from '@sinclair/typebox'

export type GetReportsResponse = Static<typeof GetReportsResponse>
export const GetReportsResponse = Type.Array(
  Type.Object({
    customerCode: Type.String(),
    customerName: Type.String(),
    offerCode: Type.String(),
    offerName: Type.String(),
    orderDate: DateSchema,
    subscriptionStatus: Type.String(),
    product: Type.String(),
    planPeriod: Type.String(),
    planAmount: Type.Number(),
    amountPaid: Type.Number(),
    paidRecurringCount: Type.Number(),
    paidRecurringAmount: Type.Number(),
    nextChargeDate: Type.String(),
    lastTransactionCode: Type.String(),
    lastTransactionDate: Type.String(),
    cancellationRequestDate: DateSchema,
    cancellationEffectiveDate: DateSchema,
    freePeriod: Type.Boolean(),
    freePeriodDuration: Type.Number(),
    freePeriodExpiration: Type.String(),
    paymentMethod: Type.String(),
  }),
)

export type GetTransactionsResponse = Static<typeof GetTransactionsResponse>
export const GetTransactionsResponse = Type.Array(
  Type.Object({
    transactionId: Type.String(),
    statusTransaction: Type.String(),
    transactionsCreatedAt: DateSchema,
    transactionsUpdatedAt: Type.Optional(DateSchema),
    paymentConfirmation: Type.String(),
    productId: Type.String(),
    saleMade: Type.String(),
    offerId: Type.String(),
    typePayment: Type.String(),
    amount: Type.Number(),
    affiliateSplitsId: Type.String(),
    affiliateSplitsAmount: Type.Number(),
    affiliateSplitsCommission: Type.Number(),
    affiliateSplitsCreatedAt: DateSchema,
    coproductionSplitsId: Type.String(),
    coproductionSplitsAmount: Type.Number(),
    coproductionSplitsCommission: Type.Number(),
    coproductionSplitsStatus: Type.String(),
    coproductionSplitsCreatedAt: DateSchema,
    recurrencesDuration: Type.Optional(Type.Number()),
    paidRecurringCount: Type.Number(),
    buyerName: Type.String(),
    buyerEmail: Type.String(),
    buyerAddress: Type.Object({
      street: Type.String(),
      city: Type.String(),
      state: Type.String(),
      zipCode: Type.String(),
    }),
  }),
)
