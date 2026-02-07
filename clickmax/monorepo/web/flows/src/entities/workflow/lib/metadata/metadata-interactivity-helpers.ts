import type { FlowsWithStepsSchema } from '@clickmax/flows-sdk'
import type { FlowMode } from '@/entities/workflow/lib/workflow-helpers'

export interface FlowInteractivity {
  interactive: boolean
  shouldValidate: boolean
  mode: FlowMode
}

const interactiveModes: FlowMode[] = ['draft', 'scheduled']
const shouldValidateModes: FlowMode[] = [...interactiveModes, 'active', 'closed']

export function loadInteractivityFromWorkflow(
  source: FlowInteractivity,
  flow: FlowsWithStepsSchema,
  isShared: boolean,
) {
  const mode: FlowMode = isShared ? 'shared' : flow.mode

  source.mode = mode
  source.interactive = interactiveModes.includes(mode)
  source.shouldValidate = shouldValidateModes.includes(mode)
}
