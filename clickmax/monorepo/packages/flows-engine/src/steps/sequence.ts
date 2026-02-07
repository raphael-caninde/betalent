import type { SequenceStepSchema } from '@clickmax/flows-elements'
import type { StepHandlerResult } from '../util/types.js'

/**
 * Step de sequencia é especial pois ela é apenas um artificio visual no sistema.
 *
 * Ela também é simples de ser implementada pois segue algumas regras:
 *
 * - Todos os "childrens" de uma sequencia estão presentes no mesmo nível de
 *   profundidade do step de sequencia.
 * - O target de uma sequencia é o id do primeiro child step.
 * - O ultimo target de uma sequencia é o primeiro step depois da sequencia para
 *  ser executado
 *
 * Dessa forma, mesmo que a sequencia tenha inner steps, podemos continuar
 * seguindo a "linked-list" de steps que executamos o fluxo corretamente.
 */
export async function* handleSequenceStep(
  instanceIds: string[],
): StepHandlerResult<SequenceStepSchema> {
  for (const instanceId of instanceIds) {
    yield {
      instanceId,
      next: 'continue',
    }
  }
}
