import type { MatchOfferConditionalStepSchema } from '@clickmax/flows-elements'
import type { ConditionalGenerator, ProcessorContext } from '../util/types.js'

export async function* handleMatchOfferConditional(
  instanceIds: string[],
  ctx: ProcessorContext,
  conditional: MatchOfferConditionalStepSchema,
): ConditionalGenerator {
  ctx.log.debug({
    instanceIds,
    conditional: conditional.type,
  })

  for (const instanceId of instanceIds) {
    yield {
      instanceId,
      next: `${true}`,
    }
  }
}
