export interface StatisticItem {
  value: string
  label: string
}

export interface DateRangeValue {
  startDate: string
  endDate: string
}

export interface DateRangeStatistic {
  value: DateRangeValue
  label: string
}

export interface CompanyStatisticItem {
  name: string
  value: number
}

export interface CompanyStatistic {
  value: CompanyStatisticItem[]
  label: string
}

export interface ServiceOrderStats {
  dateRange: DateRangeStatistic
  total: StatisticItem
  finalized: StatisticItem
  requested: StatisticItem
  awaitingApproval: StatisticItem
  available: StatisticItem
  needsRevalidation: StatisticItem
  level1: StatisticItem
  level2: StatisticItem
  level3: StatisticItem
  activityCriticalUnplanned: StatisticItem
  activityCriticalPlanned: StatisticItem
  activityEmergency: StatisticItem
  serviceCold: StatisticItem
  serviceHot: StatisticItem
  risksElectrical: StatisticItem
  risksMovementLoad: StatisticItem
  risksMovementHeight: StatisticItem
  risksExcavation: StatisticItem
  risksConfinedSpace: StatisticItem
  risksToxicFlammable: StatisticItem
  risksNitrogen: StatisticItem
  companies: CompanyStatistic
}

interface ApiResponse<T> {
  data: T
  statusCode: number
}

export type ApiServiceOrderStatsResponse = ApiResponse<ServiceOrderStats>
