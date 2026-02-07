import {
  GatewaySellerBankAccountSchema,
  PaymentsSellerBusinessSchema,
  SellerSchema,
} from '@clickmax/models/payments'
import { type Static, Type } from '@sinclair/typebox'

export type CreateGatewaySellerBankAccount = Static<typeof CreateGatewaySellerBankAccount>
export const CreateGatewaySellerBankAccount = Type.Object({
  externalId: GatewaySellerBankAccountSchema.properties.externalId,
  sellerId: GatewaySellerBankAccountSchema.properties.sellerId,
  gatewayId: GatewaySellerBankAccountSchema.properties.gatewayId,
})

export type CreateOrUpdateBankAccount = Static<typeof CreateOrUpdateBankAccount>
export const CreateOrUpdateBankAccount = Type.Intersect([
  Type.Object({
    firstName: SellerSchema.properties.firstName,
    lastName: SellerSchema.properties.lastName,
    document: SellerSchema.properties.document,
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
