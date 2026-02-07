import { Uuid } from '@clickmax/models/base'
import { type Static, Type } from '@sinclair/typebox'

export type AutocompleteProjectSchema = Static<typeof AutocompleteProjectSchema>
export const AutocompleteProjectSchema = Type.Object({
  id: Uuid,
  name: Type.String(),
  description: Type.Optional(Type.String()),
})

export type AutocompleteOfferSchema = Static<typeof AutocompleteOfferSchema>
export const AutocompleteOfferSchema = Type.Object({
  id: Uuid,
  name: Type.String(),
  description: Type.Optional(Type.String()),
})

export type AutocompleteProductSchema = Static<typeof AutocompleteProductSchema>
export const AutocompleteProductSchema = Type.Object({
  id: Uuid,
  name: Type.String(),
})
