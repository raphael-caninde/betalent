import type { MatchStateVariableConditionalStepSchema } from '@clickmax/flows-elements'
import type { ConditionalGenerator, ProcessorContext } from '../util/types.js'

export async function* handleMatchStateVariableConditional(
  instanceIds: string[],
  ctx: ProcessorContext,
  conditional: MatchStateVariableConditionalStepSchema,
): ConditionalGenerator {
  const instances = await ctx.flowsDb
    .selectFrom('FlowInstances')
    .select('id')
    .select((eb) => eb.ref('state', '->').key(conditional.name).as('field'))
    .where('id', 'in', instanceIds)
    .stream()

  for await (const instance of instances) {
    // Faz a conversão de false para boolean
    if (instance.field === 'false') instance.field = false
    if (conditional.value === 'false') conditional.value = false

    yield {
      instanceId: instance.id,
      // Ex: o valor pode ser 'true' ou true
      // biome-ignore lint/suspicious/noDoubleEquals: comparação simples.
      next: `${instance.field == conditional.value || (instance.field === 'false' && conditional.value === false)}`,
    }
  }
}
