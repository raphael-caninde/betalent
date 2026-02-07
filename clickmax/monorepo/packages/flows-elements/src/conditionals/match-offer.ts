import { type Static, Type } from '@sinclair/typebox'
import { Uuid } from '../util/external.js'
import { createConditional } from './base.js'

export type MatchOfferConditionalStepSchema = Static<typeof MatchOfferConditionalStepSchema>
export const MatchOfferConditionalStepSchema = createConditional(
  'matchOffer',
  { productId: Uuid, productName: Type.String() },
  { $id: 'MatchOfferConditionalStep' },
)
