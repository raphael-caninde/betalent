export interface CheckExecutionFilterOptions {
  storeIds: Array<{
    label: string
    value: number
  }>
  planogramsIds: Array<{
    label: string
    value: number
  }>
}

export interface CheckExecutionSelectedOptions {
  planogramIds?: Array<number>
  storeIds?: Array<number>
  status?: string[]
  companyId?: number
}
