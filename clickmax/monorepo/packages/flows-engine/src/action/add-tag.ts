import type { AddTagActionStepSchema } from '@clickmax/flows-elements'
import type { ProcessorContext, StepHandlerResult } from '../util/types.js'

export async function* handleAddTagActionStep(
  step: AddTagActionStepSchema,
  instanceIds: string[],
  ctx: ProcessorContext,
): StepHandlerResult<AddTagActionStepSchema> {
  const instances = await ctx.flowsDb
    .selectFrom('FlowInstances')
    .select(['id', 'state', 'jobId', 'status'])
    .where('id', 'in', instanceIds)
    .execute()

  const tagIds = Array.isArray(step.input.tagId) ? step.input.tagId : [step.input.tagId]
  const leadIds = instances.map((i) => i.state.leadId as string)

  const alreadyApplied = await ctx.crmDb
    .selectFrom('AppliedTags')
    .select(['leadId', 'tagId'])
    .where('leadId', 'in', leadIds)
    .where('tagId', 'in', tagIds)
    .execute()

  const nonAppliedTags = tagIds.flatMap((tagId) => {
    const toApply = leadIds.filter(
      (leadId) =>
        !alreadyApplied.some((applied) => applied.leadId === leadId && applied.tagId === tagId),
    )

    return toApply.map((leadId) => ({ tagId, leadId }))
  })

  if (nonAppliedTags.length !== 0) {
    await ctx.crmDb.insertInto('AppliedTags').values(nonAppliedTags).execute()

    for (const { tagId, leadId } of nonAppliedTags) {
      void ctx.dispatcher?.dispatch(
        'crm.tag.lead.apply.v1',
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
