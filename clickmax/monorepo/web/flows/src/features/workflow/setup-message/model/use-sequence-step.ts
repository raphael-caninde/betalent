import type { SequenceStep } from '@clickmax/flows-sdk'
import { getStepMetadata } from '@/entities/workflow/lib/step-helpers/metadata-helpers'
import type { SequenceInnerStep } from '@/entities/workflow/lib/step-helpers/sequence'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'

export function useSequenceStep(stepId: string) {
  const { getStepById, getStepListById } = useWorkflowStep()

  const sequenceStep = getStepById<SequenceStep>(stepId)

  const metadata = getStepMetadata(sequenceStep)
  const innerStepIds = sequenceStep?.input?.stepIds || []
  const innerSteps = getStepListById(innerStepIds) as Array<SequenceInnerStep>

  return { sequenceStep, innerSteps, innerStepIds, metadata }
}
