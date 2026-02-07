import type { PageVisitedConditionalStepSchema } from '@clickmax/flows-elements'
import type { ConditionalGenerator, ProcessorContext } from '../util/types.js'

export async function* handlePageVisitedConditional(
  instanceIds: string[],
  ctx: ProcessorContext,
  conditional: PageVisitedConditionalStepSchema,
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
