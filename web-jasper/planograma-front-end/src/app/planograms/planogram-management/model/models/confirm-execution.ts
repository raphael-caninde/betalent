export interface ConfirmExecutionSelectedOptions {
  planogramIds?: Array<number>
  storeIds?: Array<number>
  status?: string[]
  companyId?: number
}

export interface ConfirmExecutionFilterOptions {
  storeIds: Array<{
    label: string
    value: number
  }>
  planogramsIds: Array<{
    label: string
    value: number
  }>
}
