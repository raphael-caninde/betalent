import type { MatchReplyConditionalStepSchema } from '@clickmax/flows-elements'
import type { ConditionalGenerator, ProcessorContext } from '../util/types.js'

export async function* handleMatchReplyConditional(
  instanceIds: string[],
  ctx: ProcessorContext,
  conditional: MatchReplyConditionalStepSchema,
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
