import type { FlowsWithStepsSchema } from '@clickmax/flows-sdk'
import { createImportStep } from '@/entities/workflow/lib/import/import-factory'
import type {
  ImportFlowData,
  ImportFlowStepDataMap,
  ImportFlowSteps,
  ImportFlowStepType,
} from '@/entities/workflow/lib/import/import-helpers'
import {
  addImportData,
  getImportInitialData,
  getStepImportData,
} from '@/entities/workflow/lib/import/import-helpers'

export function loadImportSteps(source: ImportFlowData, flow: FlowsWithStepsSchema) {
  const importSteps: ImportFlowSteps = [
    createImportStep('project', getImportInitialData('project')),
  ]

  for (const step of flow.steps) {
    const importDataList = getStepImportData(step)

    if (!importDataList.length) continue

    for (const data of importDataList) {
      addImportData(data, step.id, importSteps)
    }
  }

  importSteps.push(createImportStep('name', flow.name))

  source.importSteps = importSteps
}

export function setImportData<T extends ImportFlowStepType>(
  source: ImportFlowData,
  index: number,
  data: ImportFlowStepDataMap[T],
) {
  const step = source.importSteps[index]

  if (!step) return

  step.data = data
}
