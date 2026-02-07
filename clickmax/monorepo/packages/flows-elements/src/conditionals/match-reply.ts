import { type Static, Type } from '@sinclair/typebox'
import { Uuid } from '../util/external.js'
import { createConditional } from './base.js'

export type MatchReplyConditionalStepSchema = Static<typeof MatchReplyConditionalStepSchema>
export const MatchReplyConditionalStepSchema = createConditional(
  'matchReply',
  { responseId: Uuid, responseValue: Type.String() },
  { $id: 'MatchReplyConditionalStep' },
)
