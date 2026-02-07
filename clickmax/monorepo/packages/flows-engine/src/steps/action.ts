import type { ActionStepSchema } from '@clickmax/flows-elements'
import { handleAddTagActionStep } from '../action/add-tag.js'
import { handleRemoveTagActionStep } from '../action/remove-tag.js'
import { JobError } from '../util/error.js'
import { assertType, type ProcessorContext } from '../util/types.js'
import { handleDebugStep } from './debug.js'

export function handleActionStep(
  step: ActionStepSchema,
  instanceIds: string[],
  ctx: ProcessorContext,
) {
  switch (step.action) {
    case 'debug':
      return handleDebugStep(step, instanceIds, ctx)

    case 'addContactToList':
    case 'removeContactFromList':
      //   return handleAddContactToListActionStep(step, instanceIds, ctx)
      //   return handleRemoveContactToListActionStep(step, instanceIds, ctx)
      throw new JobError('Action not implemented', { step })

    case 'addTag':
      return handleAddTagActionStep(step, instanceIds, ctx)

    case 'removeTag':
      return handleRemoveTagActionStep(step, instanceIds, ctx)

    default:
      assertType<typeof step, never>(true)
      throw new JobError('Unknown action type', { step })
  }
}
