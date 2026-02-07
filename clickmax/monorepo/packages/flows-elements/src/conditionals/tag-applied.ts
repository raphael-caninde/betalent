import type { Static } from '@sinclair/typebox'
import { Uuid } from '../util/external.js'
import { createConditional } from './base.js'

export type TagAppliedConditionalStepSchema = Static<typeof TagAppliedConditionalStepSchema>
export const TagAppliedConditionalStepSchema = createConditional(
  'tagApplied',
  { tagId: Uuid },
  { $id: 'TagAppliedConditionalStep' },
)
