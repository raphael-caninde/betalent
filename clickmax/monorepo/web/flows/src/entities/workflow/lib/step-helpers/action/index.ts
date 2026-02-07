import type { ActionStep } from '@clickmax/flows-sdk'
import type { PossibleTagActions } from '@/entities/workflow/lib/step-helpers/action/tag'

export const isActionStep = (step: unknown): step is OptionalStep<ActionStep> =>
  (step as OptionalStep<ActionStep> | undefined)?.type === 'action'

export type PossibleActions = PossibleTagActions
