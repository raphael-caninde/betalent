import type { Static } from '@sinclair/typebox'
import { Uuid } from '../util/external.js'
import { createConditional } from './base.js'

export type BelongsToListConditionalStepSchema = Static<typeof BelongsToListConditionalStepSchema>
export const BelongsToListConditionalStepSchema = createConditional(
  'belongsToList',
  { listId: Uuid },
  { $id: 'BelongsToListConditionalStep' },
)
