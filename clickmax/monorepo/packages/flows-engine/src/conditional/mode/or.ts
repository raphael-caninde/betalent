import type { ConditionalSchema } from '@clickmax/flows-elements'
import type { ConditionalGenerator, ProcessorContext } from '../../util/types.js'
import { runConditionalStatement } from '../base.js'

export async function* runConditionalOr(
  instanceIds: string[],
  ctx: ProcessorContext,
  conditionals: ConditionalSchema[],
): ConditionalGenerator {
  const falsy = new Set(instanceIds)

  for (const conditional of conditionals) {
    // Todas instancias já deram true
    if (falsy.size === 0) {
      return
    }

    for await (const result of runConditionalStatement(Array.from(falsy), ctx, conditional)) {
      // Achamos uma condição verdadeira, então não precisamos mais verificar
      // remove o instanceId do conjunto de falsos e já faz um early yield
      if (result.next === 'true') {
        falsy.delete(result.instanceId)
        yield result
      }
    }
  }

  // Nenhuma condição foi verdadeira para essas instâncias
  for (const instanceId of falsy) {
    yield {
      instanceId,
      next: 'false',
    }
  }
}
