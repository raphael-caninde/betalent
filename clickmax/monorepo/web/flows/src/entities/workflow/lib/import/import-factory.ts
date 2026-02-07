import type {
  ImportFlowStep,
  ImportFlowStepDataMap,
  ImportFlowStepOptions,
  ImportFlowStepType,
} from '@/entities/workflow/lib/import/import-helpers'

export function createImportStep<T extends ImportFlowStepType>(
  type: T,
  initialData: ImportFlowStepDataMap[T],
  data?: ImportFlowStepOptions<T>,
): ImportFlowStep<T> {
  return {
    match: '',
    stepIds: [],
    ...data,
    data: initialData,
    type,
  }
}
