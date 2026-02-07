import type { ImportSharedFlowBodyStepOverridesItem } from '@clickmax/flows-sdk'
import { useState } from 'react'
import type {
  ImportFlowStepName,
  ImportFlowStepProject,
} from '@/entities/workflow/lib/import/import-helpers'
import type { ImportSharedFlowMutationBody } from '@/entities/workflow/model/hooks/use-import-workflow-mutation'
import { useImportFlow } from '@/entities/workflow/model/import-workflow'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'

export function useImportFlowSteps() {
  const { snapshot, store } = useImportFlow()
  const { processStepsOnSave } = useWorkflowStep()

  const totalSteps = snapshot.importSteps.length

  const [index, setIndex] = useState(0)

  const currentStep = snapshot.importSteps[index]!

  const nextStep = () => setIndex((s) => Math.min(s + 1, totalSteps))
  const prevStep = () => setIndex((s) => Math.max(s - 1, 0))

  function getImportFlowBody(): ImportSharedFlowMutationBody {
    const importSteps = store.importSteps

    const projectStep = importSteps[0] as ImportFlowStepProject
    const { projectId, projectSlug } = projectStep.data
    const nameStep = importSteps[importSteps.length - 1] as ImportFlowStepName

    const stepOverrides = processStepsOnSave() as unknown as ImportSharedFlowBodyStepOverridesItem[]

    return {
      name: nameStep.data,
      projectId,
      projectSlug,
      stepOverrides,
    }
  }

  return {
    snapshot,
    nextStep,
    prevStep,
    index,
    totalSteps,
    getImportFlowBody,
    currentStep: currentStep as Mutable<typeof currentStep>,
  }
}
