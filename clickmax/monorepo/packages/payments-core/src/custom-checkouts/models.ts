import { UsersSchema } from '@clickmax/models/api'
import { CustomCheckoutSchema } from '@clickmax/models/payments'
import { type Static, Type } from '@sinclair/typebox'

export type GetCustomCheckoutResponse = Static<typeof GetCustomCheckoutResponse>
export const GetCustomCheckoutResponse = Type.Object({
  configs: CustomCheckoutSchema.properties.configs,
  isOTO: Type.Boolean(),
})

export type CreateCustomCheckout = Static<typeof CreateCustomCheckout>
export const CreateCustomCheckout = Type.Object({
  configs: CustomCheckoutSchema.properties.configs,
})

export type SetCustomCheckoutRequest = Static<typeof SetCustomCheckoutRequest>
export const SetCustomCheckoutRequest = Type.Object({
  configs: CustomCheckoutSchema.properties.configs,
  pageId: CustomCheckoutSchema.properties.pageId,
})

export type SetCustomCheckoutRequestInternal = Static<typeof SetCustomCheckoutRequestInternal>
export const SetCustomCheckoutRequestInternal = Type.Object({
  ...SetCustomCheckoutRequest.properties,
  affiliateId: UsersSchema.properties.id,
})
