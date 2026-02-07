import type { RemoveTagActionStepSchema } from '@clickmax/flows-elements'
import type { ProcessorContext, StepHandlerResult } from '../util/types.js'

export async function* handleRemoveTagActionStep(
  step: RemoveTagActionStepSchema,
  instanceIds: string[],
  ctx: ProcessorContext,
): StepHandlerResult<RemoveTagActionStepSchema> {
  const instances = await ctx.flowsDb
    .selectFrom('FlowInstances')
    .select(['id', 'state', 'jobId', 'status'])
    .where('id', 'in', instanceIds)
    .execute()

  const tagIds = Array.isArray(step.input.tagId) ? step.input.tagId : [step.input.tagId]
  const leadIds = instances.map((i) => i.state.leadId as string)

  const deleted = await ctx.crmDb
    .deleteFrom('AppliedTags')
    .where('tagId', 'in', tagIds)
    .where('leadId', 'in', leadIds)
    .returning(['leadId', 'tagId'])
    .execute()

  if (deleted.length !== 0) {
    for (const { leadId, tagId } of deleted) {
      void ctx.dispatcher?.dispatch(
        'crm.tag.lead.remove.v1',
        { leadId, tagId: [tagId] },
        { logger: ctx.log },
      )
    }
  }

  for (const instanceId of instanceIds) {
    yield {
      instanceId,
      next: 'continue',
    }
  }
}
