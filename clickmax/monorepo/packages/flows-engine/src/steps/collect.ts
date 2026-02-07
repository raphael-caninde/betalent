import type { CollectStepSchema } from '@clickmax/flows-elements'
import { sanitizeReply } from '../util/extractor.js'
import type { ProcessorContext, StepHandlerResult } from '../util/types.js'

export async function* handleCollectStep(
  step: CollectStepSchema,
  instanceIds: string[],
  ctx: ProcessorContext,
): StepHandlerResult<CollectStepSchema> {
  const instances = await ctx.flowsDb
    .selectFrom('FlowInstances')
    .select(['id', 'state', 'ownerId'])
    .where('id', 'in', instanceIds)
    .stream()

  const promises = []

  for await (const { id, state, ownerId } of instances) {
    // Não tem reply, logo não tem o que fazer
    if (!state.reply) {
      ctx.log.error({ instanceId: id, state }, 'No reply found for instance')

      yield {
        instanceId: id,
        next: 'false',
      }

      continue
    }

    const reply = sanitizeReply(state.reply, step.input.field)

    // resposta inválida
    if (!reply.valid) {
      yield {
        instanceId: id,
        next: 'false',
      }

      continue
    }

    // Custom é diferente, pois ele insere no FlowsInstance, e não no próprio Lead
    if (step.input.field === 'custom') {
      if (!step.input.customFieldName) {
        ctx.log.error({ instanceId: id }, 'Custom field name not defined')
      }

      yield {
        instanceId: id,
        next: `${!!step.input.customFieldName}`,
        stateToMerge: step.input.customFieldName
          ? { [step.input.customFieldName]: reply.data }
          : {},
      }

      continue
    }

    // Lead já existe, logo atualize o campo
    if (state.leadId) {
      promises.push(
        ctx.crmDb
          .updateTable('Leads')
          .where('id', '=', state.leadId)
          .set('updatedAt', new Date())
          .set(step.input.field, reply.data)
          .execute(),
      )

      yield {
        instanceId: id,
        next: 'true',
      }

      continue
    }

    // Cria o leadId e insira o leadId no state
    const lead = await ctx.crmDb
      .insertInto('Leads')
      .values({ [step.input.field]: reply.data, ownerId })
      .returning('id')
      .executeTakeFirstOrThrow()

    yield {
      instanceId: id,
      next: 'true',
      stateToMerge: { leadId: lead.id },
    }
  }

  await Promise.all(promises)
}
