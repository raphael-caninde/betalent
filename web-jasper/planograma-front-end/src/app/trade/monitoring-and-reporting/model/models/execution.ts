import type { StringFilterOption } from '@/app/planograms/notification/model/models/filter-options'

export interface ValidateExecutionFilters {
  negotiationType?: string[]
  storeId?: number
  supplier?: string
  period?: Date[]
  classification?: string
  category?: string
  statusControl?: string
}

export interface ValidateExecutionFilterOptions {
  negotiationType: Array<StringFilterOption>
  status: Array<StringFilterOption>
}
