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

export type AutocompleteUTMSchema = Static<typeof AutocompleteUTMSchema>
export const AutocompleteUTMSchema = Type.Object({
  utmSource: Type.Array(Type.String()),
  utmMedium: Type.Array(Type.String()),
  utmCampaign: Type.Array(Type.String()),
  utmContent: Type.Array(Type.String()),
  utmTerm: Type.Array(Type.String()),
})
