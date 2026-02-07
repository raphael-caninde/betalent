import type { ConditionalSchema } from '@clickmax/flows-elements'
import { JobError } from '../util/error.js'
import { assertType, type ConditionalGenerator, type ProcessorContext } from '../util/types.js'
import { handleBelongsToListConditional } from './belongs-to-list.js'
import { handleMatchLeadAttributeConditional } from './match-lead-attribute.js'
import { handleMatchOfferConditional } from './match-offer.js'
import { handleMatchReplyConditional } from './match-reply.js'
import { handleMatchStateVariableConditional } from './match-state-variable.js'
import { handlePageVisitedConditional } from './page-visited.js'
import { handleTagAppliedConditional } from './tag-applied.js'

export function runConditionalStatement(
  instanceIds: string[],
  ctx: ProcessorContext,
  conditional: ConditionalSchema,
): ConditionalGenerator {
  switch (conditional.type) {
    case 'tagApplied':
      return handleTagAppliedConditional(instanceIds, ctx, conditional)

    case 'belongsToList':
      return handleBelongsToListConditional(instanceIds, ctx, conditional)

    case 'matchLeadAttribute':
      return handleMatchLeadAttributeConditional(instanceIds, ctx, conditional)

    case 'matchStateVariable':
      return handleMatchStateVariableConditional(instanceIds, ctx, conditional)

    case 'matchOffer':
      return handleMatchOfferConditional(instanceIds, ctx, conditional)

    case 'matchReply':
      return handleMatchReplyConditional(instanceIds, ctx, conditional)

    case 'pageVisited':
      return handlePageVisitedConditional(instanceIds, ctx, conditional)

    default:
      assertType<typeof conditional, never>(true)
      throw new JobError('Unknown conditional type', { conditional })
  }
}
