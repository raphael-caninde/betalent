import type { ConditionalSchema } from '@clickmax/flows-elements'
import type { ConditionalGenerator, ProcessorContext } from '../../util/types.js'
import { runConditionalStatement } from '../base.js'

export async function* runConditionalAnd(
  instanceIds: string[],
  ctx: ProcessorContext,
  conditionals: ConditionalSchema[],
): ConditionalGenerator {
  const truthy = new Set(instanceIds)

  for (const conditional of conditionals) {
    // Todas instancias já deram false
    if (truthy.size === 0) {
      return
    }

    for await (const result of runConditionalStatement(Array.from(truthy), ctx, conditional)) {
      // Achamos uma condição falsa, então não precisamos mais verificar
      // remove o instanceId do conjunto de verdadeiros e já faz um early yield
      if (result.next === 'false') {
        truthy.delete(result.instanceId)
        yield result
      }
    }
  }

  // Todas as condições foram verdadeiras para essas instâncias
  for (const instanceId of truthy) {
    yield {
      instanceId,
      next: 'true',
    }
  }
}
