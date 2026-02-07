export function historyPlanogramFromJson(json: Record<string, any>): HistoryPlanogram {
  return {
    id: json.id,
    planogramId: json.planogram_id,
    reason: json.reason,
    storeName: json.store_name,
    planogramName: json.planogram_name,
    createdAt: json.created_at
  }
}

export interface HistoryPlanogram {
  id: number
  planogramId: number
  reason: string
  storeName: string
  planogramName: string
  createdAt: string
}

export interface HistoryPlanogramQueryParams {
  currentPage?: number
  perPage?: number
  search?: string
  storeIds?: Array<number>
  planogramIds?: Array<number>
  orderBy?: string
  orderDirection?: string
  companyId?: number
  paginate?: boolean
}

export interface HistoryPlanogramFilterOptions {
  storeIds: Array<{
    label: string
    value: number
  }>
  planogramsIds: Array<{
    label: string
    value: number
  }>
}

export interface HistoryPlanogramSelectedOptions {
  planogramIds?: Array<number>
  storeIds?: Array<number>
  companyId?: number
}
