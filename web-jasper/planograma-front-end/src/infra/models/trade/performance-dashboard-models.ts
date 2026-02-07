import type { StringFilterOption } from '@/app/planograms/notification/model/models/filter-options'

export interface PerformanceDashboardParams {
  negotiationType?: string
  storeId?: number
  userId?: number
  supplierId?: number
  period?: Date[]
  periodType?: 'week' | 'month' | 'year'
  search?: string
  paginate?: boolean
  statusControl?: string | null
  perPage?: number
  page?: number
  orderBy?: string
  orderDirection?: string
}

type Metric = {
  value: number
  percentage_change: string
}

type StoreSales = {
  store_id: number
  store_name: string
  series: Record<string, number>
}

type OpportunitiesValue = {
  total: number
  occupation: number
  value: number
}

type NegotiatedItem = {
  classification_id: number
  classification_name: string
  total_items: number
}

export interface PerformanceDashboardResponse {
  points_to_negotiate: Metric
  points_under_negotiation: Metric
  points_executed: Metric
  points_not_executed: Metric
  operational_efficiency: Metric
  sales_per_store: StoreSales[]
  value_of_all_opportunities: OpportunitiesValue
  comparison_of_negotiated_items: NegotiatedItem[]
}

type MetricValue = {
  value: number
  percentageChange: string
}
type ValueOfAllOpportunities = {
  total: number
  occupation: number
  value: number
}

export type ComparisonOfNegotiatedItem = {
  classificationId: number
  classificationName: string
  totalItems: number
}

export interface PerformanceDashboard {
  pointsToNegotiate: MetricValue
  pointsUnderNegotiation: MetricValue
  pointsExecuted: MetricValue
  pointsNotExecuted: MetricValue
  operationalEfficiency: MetricValue
  salesPerStore: any[]
  valueOfAllOpportunities: ValueOfAllOpportunities
  comparisonOfNegotiatedItems: ComparisonOfNegotiatedItem[]
}

export function performanceDashboardTradeFromJson(
  json: PerformanceDashboardResponse
): PerformanceDashboard {
  return {
    pointsToNegotiate: {
      value: json.points_to_negotiate.value,
      percentageChange: json.points_to_negotiate.percentage_change
    },
    pointsUnderNegotiation: {
      value: json.points_under_negotiation.value,
      percentageChange: json.points_under_negotiation.percentage_change
    },
    pointsExecuted: {
      value: json.points_executed.value,
      percentageChange: json.points_executed.percentage_change
    },
    pointsNotExecuted: {
      value: json.points_not_executed.value,
      percentageChange: json.points_not_executed.percentage_change
    },
    operationalEfficiency: {
      value: json.operational_efficiency.value,
      percentageChange: json.operational_efficiency.percentage_change
    },
    comparisonOfNegotiatedItems: json.comparison_of_negotiated_items.map((item: any) => ({
      classificationId: item.classification_id,
      classificationName: item.classification_name,
      totalItems: item.total_items
    })),
    salesPerStore: json.sales_per_store,
    valueOfAllOpportunities: json.value_of_all_opportunities
  }
}

export interface Supplier {
  id: number
  name: string
}
type SupplierGroups = Record<string, Supplier[]>

export interface PerformanceDashboardTableResponse {
  classification: string
  category: string
  store: string
  status: string
  supplier: SupplierGroups | string
  start_of_negotiation: string
  end_of_negotiation: string
  image_url: string
}

export interface PerformanceDashboardTable {
  classification: string
  category: string
  store: string
  status: string
  supplier?: Supplier[]
  startOfNegotiation: string
  endOfNegotiation: string
  imageUrl: string
}

export function performanceDashboardTableFromJson(
  json: PerformanceDashboardTableResponse
): PerformanceDashboardTable {
  let supplierFormatted = json.supplier

  if (typeof json.supplier === 'string') {
    supplierFormatted = JSON.parse(json?.supplier)
  }

  return {
    classification: json.classification,
    category: json.category,
    store: json.store,
    status: json.status,
    supplier: supplierFormatted ? Object.values(supplierFormatted).flat() : undefined,
    startOfNegotiation: json.start_of_negotiation,
    endOfNegotiation: json.end_of_negotiation,
    imageUrl: json.image_url
  }
}

export interface PerformanceDashboardFilters {
  negotiationType?: string
  storeId?: number
  userIdString?: number
  supplierId?: number
  period?: Date[]
  periodType?: 'week' | 'month' | 'year'
  statusControl?: string
}
export interface DashboardTradeFilterOptions {
  negotiationType: Array<StringFilterOption>
  status: Array<StringFilterOption>
}
