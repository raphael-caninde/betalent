export interface ViewPlanogramFilterOptions {
  storeIds: Array<{
    label: string
    value: number
  }>
  planogramsIds: Array<{
    label: string
    value: number
  }>
}

export interface ViewPlanogramSelectedFilter {
  planogramId?: number
  storeId?: number
  companyId?: number
}
