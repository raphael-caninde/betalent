import type { ImportFlowStepType } from '@/entities/workflow/lib/import/import-helpers'

export interface ImportStepProps<T extends ImportFlowStepType = ImportFlowStepType> {
  type: T
  index: number
}
