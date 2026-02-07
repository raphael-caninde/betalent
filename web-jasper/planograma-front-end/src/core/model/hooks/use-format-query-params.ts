import { DateHelpers } from '@/core/infra/helpers/date-helpers'

export function useFormatQueryParams(params?: Record<any, any>) {
  if (!params) return {}

  const queryParams = {
    page: params?.page,
    per_page: params?.perPage,
    paginate: params?.paginate,
    initial_date: params?.initialDate,
    final_date: params?.finalDate,
    planogram_ids:
      typeof params?.planogramIds === 'number' ? [params?.planogramIds] : params?.planogramIds,
    store_ids: typeof params?.storeIds === 'number' ? [params?.storeIds] : params?.storeIds,
    company_ids: typeof params?.companyIds === 'number' ? [params.companyIds] : params?.companyIds,
    company_id: params?.companyId,
    planogram_id: params?.planogramId,
    store_id: params?.storeId,
    order_by: params?.orderBy,
    order_direction: params?.orderDirection,
    search: params?.search,
    flag: params?.flag,
    status: params?.status,
    grouped: params?.grouped,
    negotiationType: params?.negotiationType,
    negotiation_type: params?.negotiationType,
    classification: params?.classification,
    category: params?.category,
    initial_assembly_date: DateHelpers.localeToIsoDateString(params?.period?.[0]),
    final_assembly_date: DateHelpers.localeToIsoDateString(params?.period?.[1]),
    start_date: DateHelpers.localeToIsoDateString(params?.period?.[0]),
    end_date: DateHelpers.localeToIsoDateString(params?.period?.[1]),
    supplier: params?.supplier,
    supplier_id: params?.supplierId,
    user_id: params?.userId,
    period_type: params?.periodType,
    type: params?.type,
    signature_completed_at: params?.period
  }

  return Object.fromEntries(Object.entries(queryParams).filter(([, value]) => value !== undefined))
}

export function formatParams(params?: Params): Partial<QueryParams> {
  if (!params) return {}

  const queryParams: Partial<QueryParams> = {
    page: params?.page,
    per_page: params?.perPage,
    paginate: params?.paginate,
    initial_date: params?.initialDate,
    final_date: params?.finalDate,
    planogram_ids:
      typeof params?.planogramIds === 'number' ? [params?.planogramIds] : params?.planogramIds,
    store_ids: typeof params?.storeIds === 'number' ? [params?.storeIds] : params?.storeIds,
    tenant_store_ids: params?.tenantStoreIds,
    tenant_planogram_ids: params?.tenantPlanogramIds,
    company_ids: typeof params?.companyIds === 'number' ? [params.companyIds] : params?.companyIds,
    company_id: params?.companyId,
    planogram_id: params?.planogramId,
    company_id_webjasper: params.companyIdWebjasper,
    store_id: params?.storeId,
    order_by: params?.orderBy,
    order_direction: params?.orderDirection,
    search: params?.search,
    flag: params?.flag,
    status: params?.status,
    grouped: params?.grouped,
    negotiation_type: params?.negotiationType,
    classification: params?.classification,
    category: params?.category,
    initial_assembly_date: DateHelpers.localeToIsoDateString(params?.period?.[0]),
    final_assembly_date: DateHelpers.localeToIsoDateString(params?.period?.[1]),
    start_date: DateHelpers.localeToIsoDateString(params?.period?.[0]),
    end_date: DateHelpers.localeToIsoDateString(params?.period?.[1]),
    supplier: params?.supplier,
    supplier_id: params?.supplierId,
    user_id: params?.userId,
    period_type: params?.periodType,
    type: params?.type,
    signature_completed_at: params?.period,
    hash: params?.hash
  }

  return Object.fromEntries(
    Object.entries(queryParams).filter(([, value]) => value !== undefined && value !== '')
  ) as Partial<QueryParams>
}

export interface Params {
  page?: number
  perPage?: number
  paginate?: boolean
  initialDate?: string
  finalDate?: string
  planogramIds?: number[]
  tenantStoreIds?: number[]
  tenantPlanogramIds?: number[]
  companyIdWebjasper?: number
  storeIds?: number[]
  companyIds?: number[]
  companyId?: number
  planogramId?: number
  storeId?: number
  orderBy?: string
  orderDirection?: string
  search?: string
  flag?: number
  status?: string | string[]
  grouped?: boolean
  negotiationType?: string
  classification?: string
  category?: string
  initialAssemblyDate?: string
  finalAssemblyDate?: string
  startDate?: string
  endDate?: string
  supplier?: string
  supplierId?: number
  userId?: number
  periodType?: string
  type?: string
  period?: string
  hash?: string
}

export interface QueryParams {
  page: number
  per_page: number
  paginate: boolean
  initial_date: string
  final_date: string
  tenant_store_ids: number[]
  tenant_planogram_ids: number[]
  planogram_ids: number[]
  store_ids: number[]
  company_id_webjasper: number
  company_ids: number[]
  company_id: number
  planogram_id: number
  store_id: number
  order_by: string
  order_direction: string
  search: string
  flag: number
  status: string | string[]
  grouped: boolean
  negotiation_type: string
  classification: string
  category: string
  initial_assembly_date: string
  final_assembly_date: string
  start_date: string
  end_date: string
  supplier: string
  supplier_id: number
  user_id: number
  period_type: string
  type: string
  signature_completed_at: string
  hash: string
}
