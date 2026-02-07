import type { Static } from '@sinclair/typebox'
import { Uuid } from '../util/external.js'
import { createConditional } from './base.js'

export type PageVisitedConditionalStepSchema = Static<typeof PageVisitedConditionalStepSchema>
export const PageVisitedConditionalStepSchema = createConditional(
  'pageVisited',
  { pageId: Uuid },
  { $id: 'PageVisitedConditionalStep' },
)
