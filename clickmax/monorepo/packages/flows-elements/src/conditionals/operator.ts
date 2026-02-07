import { type Static, Type } from '@sinclair/typebox'
import { BelongsToListConditionalStepSchema } from './belongs-to-list.js'
import { MatchLeadAttributeConditionalStepSchema } from './match-lead-attribute.js'
import { MatchOfferConditionalStepSchema } from './match-offer.js'
import { MatchReplyConditionalStepSchema } from './match-reply.js'
import { MatchStateVariableConditionalStepSchema } from './match-state-variable.js'
import { PageVisitedConditionalStepSchema } from './page-visited.js'
import { TagAppliedConditionalStepSchema } from './tag-applied.js'

export const ConditionalStatements = [
  TagAppliedConditionalStepSchema,
  BelongsToListConditionalStepSchema,
  MatchLeadAttributeConditionalStepSchema,
  MatchOfferConditionalStepSchema,
  MatchReplyConditionalStepSchema,
  MatchStateVariableConditionalStepSchema,
  PageVisitedConditionalStepSchema,
]

export type ConditionalSchema = Static<typeof ConditionalSchema>
export const ConditionalSchema = Type.Union(
  ConditionalStatements.map((schema) => Type.Ref(schema)),
  {
    $id: 'Conditional',
  },
)
