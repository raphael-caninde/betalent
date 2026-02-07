import type { Step } from '@clickmax/flows-sdk'
import { useEffect } from 'react'
import type { ImportFlowStepDataMap } from '@/entities/workflow/lib/import/import-helpers'
import {
  getImportSummary,
  type ImportFlowStep,
  type ImportFlowStepType,
} from '@/entities/workflow/lib/import/import-helpers'
import { useBuilder } from '@/entities/workflow/model/builder-store'
import { useImportFlow } from '@/entities/workflow/model/import-workflow'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'

interface ImportFlowStepDataProps<T extends ImportFlowStepType> {
  index: number
  type: T
}

export function useImportFlowStepData<T extends ImportFlowStepType>({
  index,
  type,
}: ImportFlowStepDataProps<T>) {
  const { actions: importActions, snapshot } = useImportFlow()
  const { actions: builderActions } = useBuilder()
  const workflowActions = useWorkflowStep()

  const importStep = snapshot.importSteps[index] as ImportFlowStep<T>

  useEffect(() => {
    builderActions.setHighlightNodes(importStep.stepIds)
    builderActions.setFitNodes(importStep.stepIds)
  }, [builderActions, importStep])

  function setData(data: ImportFlowStepDataMap[T]) {
    importActions.setData(index, data)
  }

  const summaryData = getImportSummary(type)

  function updateWorkflow(callback: (step: Step, index: number, steps: Step[]) => void) {
    const steps = workflowActions.getStepListById(importStep.stepIds) as Step[]

    steps.forEach(callback)
  }

  return {
    setData,
    summaryData,
    importStep,
    importSteps: snapshot.importSteps,
    workflowActions,
    updateWorkflow,
  }
}
