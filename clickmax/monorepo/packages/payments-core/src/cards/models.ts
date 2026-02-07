import { type Static, Type } from '@sinclair/typebox'

export type CreateCard = Static<typeof CreateCard>
export const CreateCard = Type.Object({
  cardId: Type.String(),
  customerId: Type.String(),
  holderName: Type.String(),
  brand: Type.String(),
  lastDigits: Type.String(),
  firstDigits: Type.String(),
  expirationMonth: Type.String(),
  expirationYear: Type.String(),
})

export type CardSchema = Static<typeof CardSchema>
export const CardSchema = Type.Object({
  cardId: Type.String(),
  externalId: Type.String(),
})
