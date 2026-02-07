import { DateSchema, Uuid } from '@clickmax/models/base'
import { PaginateInputSchema, PaginateOutputSchema } from '@clickmax/models/base/paginate'
import {
  PaymentsSellerBusinessSchema,
  SellerSchema,
  TransactionSchema,
  WithdrawSchema,
} from '@clickmax/models/payments'
import { type Static, Type } from '@sinclair/typebox'

export type GetSeller = Static<typeof GetSeller>
export const GetSeller = Type.Object({
  canEdit: Type.Boolean(),
  mcc: SellerSchema.properties.mcc,
  accountType: SellerSchema.properties.accountType,
  firstName: SellerSchema.properties.firstName,
  lastName: SellerSchema.properties.lastName,
  email: SellerSchema.properties.email,
  document: SellerSchema.properties.document,
  revenue: SellerSchema.properties.revenue,
  telephone: SellerSchema.properties.telephone,
  address: SellerSchema.properties.address,
  birthdate: SellerSchema.properties.birthdate,
  business: SellerSchema.properties.business,
  statementDescriptor: SellerSchema.properties.statementDescriptor,
  bankAccount: SellerSchema.properties.bankAccount,
})

export type CreateAndUpdateSeller = Static<typeof CreateAndUpdateSeller>
export const CreateAndUpdateSeller = Type.Intersect([
  Type.Object({
    mcc: SellerSchema.properties.mcc,
    firstName: SellerSchema.properties.firstName,
    lastName: SellerSchema.properties.lastName,
    email: SellerSchema.properties.email,
    document: SellerSchema.properties.document,
    revenue: SellerSchema.properties.revenue,
    telephone: SellerSchema.properties.telephone,
    address: SellerSchema.properties.address,
    birthdate: SellerSchema.properties.birthdate,
    statementDescriptor: SellerSchema.properties.statementDescriptor,
    bankAccount: SellerSchema.properties.bankAccount,
  }),
  Type.Union([
    Type.Object({
      accountType: Type.Literal('individual'),
    }),
    Type.Object({
      accountType: Type.Literal('company'),
      business: PaymentsSellerBusinessSchema,
    }),
  ]),
])

export type GetSellerBalance = Static<typeof GetSellerBalance>
export const GetSellerBalance = Type.Object({
  balance: Type.Integer({ minimum: 0 }),
  accountBalance: Type.Integer({ minimum: 0 }),
  bankAccount: SellerSchema.properties.bankAccount,
  unavailableBalance: Type.Integer({ minimum: 0 }),
})

export type GetSellerUnavailableBalance = Static<typeof GetSellerUnavailableBalance>
export const GetSellerUnavailableBalance = PaginateOutputSchema(
  Type.Object({
    transactionId: Type.Optional(Uuid),
    transactionShortenId: Type.Optional(Type.String()),
    commission: Type.Integer({ minimum: 0 }),
    amount: TransactionSchema.properties.amount,
    paymentMethod: TransactionSchema.properties.type,
    saleDate: TransactionSchema.properties.createdAt,
    withdrawalDate: DateSchema,
  }),
)

export type GetSellerWithdrawsQuerystring = Static<typeof GetSellerWithdrawsQuerystring>
export const GetSellerWithdrawsQuerystring = PaginateInputSchema({})

export type GetSellerWithdraws = Static<typeof GetSellerWithdraws>
export const GetSellerWithdraws = PaginateOutputSchema(
  Type.Object({
    createdAt: WithdrawSchema.properties.createdAt,
    transferredAt: WithdrawSchema.properties.transferredAt,
    status: WithdrawSchema.properties.status,
    reason: WithdrawSchema.properties.reason,
    isAutomatic: WithdrawSchema.properties.isAutomatic,
    amount: WithdrawSchema.properties.amount,
  }),
)
