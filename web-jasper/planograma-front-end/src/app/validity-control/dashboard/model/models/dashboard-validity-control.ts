export interface DashboardFilters {
  companyId?: string
  storeId?: string
  ean?: string
  statusColor?: string
  period?: Date[]
  periodType?: string
}

export interface TotalExpiredProductsParams extends DashboardFilters {}

export interface ExpiredProductStats {
  total_products: number
  total_expired_products: number
}

export interface ExpiredProductsByWeek {
  Sunday: ExpiredProductStats
  Monday: ExpiredProductStats
  Tuesday: ExpiredProductStats
  Wednesday: ExpiredProductStats
  Thursday: ExpiredProductStats
  Friday: ExpiredProductStats
  Saturday: ExpiredProductStats
}

export interface ExpiredProductsByMonth {
  January: ExpiredProductStats
  February: ExpiredProductStats
  March: ExpiredProductStats
  April: ExpiredProductStats
  May: ExpiredProductStats
  June: ExpiredProductStats
  July: ExpiredProductStats
  August: ExpiredProductStats
  September: ExpiredProductStats
  October: ExpiredProductStats
  November: ExpiredProductStats
  December: ExpiredProductStats
}

export interface ExpiredProductsByYear {
  [year: string]: ExpiredProductStats
}

export type TotalExpiredProductsResponse =
  | ExpiredProductsByWeek
  | ExpiredProductsByMonth
  | ExpiredProductsByYear

export interface MetricData {
  value: number
  percentage_change: string
}

export interface DashboardValidityControlResponse {
  stores: MetricData
  products_expiring_in_3_days: MetricData
  expired_products: MetricData
  products_with_short_shelf_life: MetricData
  products_expiring: {
    ean: string
    series: {
      [date: string]: number
    }
  }[]
}
