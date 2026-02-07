import { GatewaySellerSchema } from '@clickmax/models/payments'
import { type Static, Type } from '@sinclair/typebox'

export type CreateGatewaySeller = Static<typeof CreateGatewaySeller>
export const CreateGatewaySeller = Type.Object({
  externalId: GatewaySellerSchema.properties.externalId,
  rate: GatewaySellerSchema.properties.rate,
  sellerId: GatewaySellerSchema.properties.sellerId,
  gatewayId: GatewaySellerSchema.properties.gatewayId,
})
