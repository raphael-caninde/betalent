import type { StepSchema } from '@clickmax/flows-elements'
import { JobError } from '../util/error.js'
import { assertType, type ProcessorContext } from '../util/types.js'
import { handleActionStep } from './action.js'
import { handleCollectStep } from './collect.js'
import { handleConditionalStep } from './conditional.js'
import { handleDebugStep } from './debug.js'
import { handleDelayStep } from './delay.js'
import { handleSendMessageStep } from './send-message.js'
import { handleSequenceStep } from './sequence.js'
import { handleTimeoutStep } from './timeout.js'

/**
 * Função de proxy que chama o método handleStep necessário para cada tipo
 */
export function handleStep(step: StepSchema, instanceIds: string[], ctx: ProcessorContext) {
  switch (step.type) {
    case 'sequence':
    case 'trigger':
      // Como trigger não executa nada, podemos tratar como sequence
      // TODO: A primeira step a ser executada deveria ser a próxima do target
      // para economizar processamento
      return handleSequenceStep(instanceIds)

    case 'debug':
      return handleDebugStep(step, instanceIds, ctx)

    case 'timeout':
      return handleTimeoutStep(step, instanceIds)

    case 'action':
      return handleActionStep(step, instanceIds, ctx)

    case 'delay':
      return handleDelayStep(step, instanceIds)

    case 'collect':
      return handleCollectStep(step, instanceIds, ctx)

    case 'send_message':
      return handleSendMessageStep(step, instanceIds, ctx)

    case 'conditional':
      return handleConditionalStep(step, instanceIds, ctx)

    case 'invoke':
      throw new JobError('Step not implemented', { step, instanceIds })

    default:
      assertType<typeof step, never>(true)
      throw new JobError('Unknown step type', { step })
  }
}
