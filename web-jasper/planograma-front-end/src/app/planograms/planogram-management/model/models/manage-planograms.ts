export interface ManagePlanogramsSelectedOptions {
  companyId?: number
  storeIds?: number[]
}

export interface ManagePlanogramFilters {
  companyId?: number
  storeIds?: number[]
}

export interface ManagePlanogramsFilterSelectedOptions {
  storeIds: Array<{
    label: string
    value: number
  }>
  companyIds: Array<{
    label: string
    value: number
  }>
}

export interface ManagePlanogramsChangeStatusParams {
  planogramId: number
  tenantId: number
  storeName: string
  active: number
}

export interface ManagePlanogramsRenameFormParams {
  tenantId: number
  planogramId: number
}

export interface ManagePlanogramsRegisterRequestParams {
  tenantId: number
  planogramId: number
  name: string
}

export interface ManagePlanogramsListParams {
  currentPage?: number
  perPage?: number
  search?: string
  storeIds?: number[]
  tenantId?: number
  planogramsIds?: number
  orderBy?: string
  orderDirection?: string
}
