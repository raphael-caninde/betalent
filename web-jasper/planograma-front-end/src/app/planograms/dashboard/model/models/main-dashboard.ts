import type { GenericTableParams } from '@/core/components/news/types'

export interface DashboardFilters {
  companyId?: number
  status?: Array<string>
  planogramIds?: Array<number>
  storeIds?: Array<number>
  flag?: number
}

export interface DashboardQueries {}

export interface TotalPlanogramsQueryParamsTenant extends DashboardFilters {}

export interface PlanogramsExecutedQueryParamsTenant extends DashboardFilters {}

export interface PlanogramsNotExecutedQueryParamsTenant extends DashboardFilters {}

export interface OperationalEfficiencyQueryParamsTenant extends DashboardFilters {}

export interface ExecutedPlanogramsChartQueryParamsTenant extends DashboardFilters {}

export interface NotExecutedPlanogramsChartQueryParamsTenant extends DashboardFilters {}

export interface TotalPlanogramsResponseTenant {
  total: number
}

export interface PlanogramsExecutedResponseTenant extends TotalPlanogramsResponseTenant {}

export interface PlanogramsNotExecutedResponseTenant extends TotalPlanogramsResponseTenant {}

export interface OperationalEfficiencyResponseTenant {
  operational_efficiency: number
}

export interface PlanogramsNotExecutedChartResponseTenant {
  data: Array<number>
  labels: Array<string>
}

export interface ExecutedPlanogramsChartResponseTenant {
  x: string
  y: number
}

export interface StatusOption {
  label: string
  value: string
  background: string
  color: string
}

//WEBJASPER
export interface TotalCompaniesQueryParamsWebjasper {
  companyId?: number
}

export interface TotalStoresQueryParamsWebjasper {
  companyIds?: number
  storeIds?: Array<number>
  flagIds?: Array<number>
}

export interface TotalPlanogramsQueryParamsWebjasper {
  companyIds?: number
  storeIds?: Array<number>
  flagIds?: number
  status?: Array<string>
}

export interface TotalExecutedPlanogramsQueryParamsWebjasper {
  companyIds?: number
  storeIds?: Array<number>
  flagIds?: number
  status?: Array<string>
}

export interface OperationalEfficiencyQueryParamsWebjasper {
  companyIds?: number
  storeIds?: Array<number>
  flagIds?: number
  status?: Array<string>
}

export interface ExecutedPlanogramsChartQueryParamsWebjasper {
  companyId?: number
  storeIds?: Array<number>
  flagIds?: Array<number>
  status?: Array<string>
}

export interface NotExecutedPlanogramsChartQueryParamsWebjasper {
  companyId?: number
  storeIds?: Array<number>
  flagIds?: Array<number>
  status?: Array<string>
}

export interface GetPlanogramsParams extends GenericTableParams {
  companyId?: number
  storeIds?: Array<number>
  planogramIds?: Array<number>
  flagIds?: Array<number>
  status?: Array<string>
  initialDate?: any
  finalDate?: any
}

export interface PlanogramsQueryParamsWebjasper {
  companyId?: number
  storeIds?: Array<number>
  planogramIds?: Array<number>
  flagIds?: Array<number>
  status?: Array<string>
  currentPage?: number
  perPage?: number
  initialDate?: any
  finalDate?: any
  search?: string
  orderBy?: string
  orderDirection?: string
}

export interface TotalCompaniesResponseWebjasper {
  total: number
}

export interface TotalStoresResponseWebjasper {
  total: number
}

export interface TotalPlanogramsResponseWebjasper {
  total: number
}

export interface TotalExecutedPlanogramsResponseWebjasper {
  total: number
}

export interface OperationalEfficiencyResponseWebjasper {
  total: number
}

export interface ExecutedPlanogramsChartResponseWebjasper {
  x: string
  y: number
}

export interface NotExecutedPlanogramsChartResponseWebjasper {
  data: Array<number>
  labels: Array<string>
}
