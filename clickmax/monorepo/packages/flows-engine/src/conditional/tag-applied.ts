import type { TagAppliedConditionalStepSchema } from '@clickmax/flows-elements'
import type { ConditionalGenerator, ProcessorContext } from '../util/types.js'

export async function* handleTagAppliedConditional(
  instanceIds: string[],
  ctx: ProcessorContext,
  conditional: TagAppliedConditionalStepSchema,
): ConditionalGenerator {
  const instances = await ctx.flowsDb
    .selectFrom('FlowInstances')
    .select('id')
    .select((eb) => eb.ref('state', '->').key('leadId').as('leadId'))
    .where('id', 'in', instanceIds)
    .execute()

  const applied = await ctx.crmDb
    .selectFrom('AppliedTags')
    .select('leadId')
    .where(
      'leadId',
      'in',
      instances.map((i) => i.leadId).filter((x): x is string => !!x),
    )
    .where('tagId', '=', conditional.tagId)
    .execute()

  for (const instance of instances) {
    yield {
      instanceId: instance.id,
      next: `${applied.findIndex((a) => a.leadId === instance.leadId) !== -1}`,
    }
  }
}
