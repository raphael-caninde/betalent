export interface RequestedVisitsFilter {
  companyId?: number
  planogramIds?: Array<number>
  storeIds?: Array<number>
}

export interface RequestedVisitsParams {
  tenantStoreIds?: Array<number>
  tenantPlanogramIds?: Array<number>
  search?: string
  page?: number
  perPage?: number
  orderBy?: string
  orderDirection?: string
}

export function requestedVisitsAdminFromJson(json: Record<string, any>): RequestedVisitsAdmin {
  return {
    id: json?.id,
    agencyId: json?.agency_id,
    agencyName: json?.agency_name,
    hourRate: json?.hour_rate,
    isBudgetSent: json?.is_budget_sent,
    isEmailSent: json?.is_email_sent,
    completeAddress: json?.complete_address,
    createdAt: json?.created_at,
    estimatedExecutionTime: json?.estimated_execution_time,
    phone: json?.phone,
    planogramName: json?.planogram_name,
    responsiblePerson: json?.responsible_person,
    scheduledDatetime: json?.scheduled_datetime,
    status: json?.status,
    storeName: json?.store_name,
    tenantName: json?.tenant_name
  }
}

export interface RequestedVisitsAdmin {
  id: string
  agencyId: number
  tenantName: string
  storeName: string
  planogramName: string
  completeAddress: string
  responsiblePerson: string
  phone: string
  scheduledDatetime: string
  estimatedExecutionTime: string
  hourRate: number
  agencyName: string
  isEmailSent: boolean
  isBudgetSent: boolean
  status: string
  createdAt: string
}

export interface ScheduleVisit {
  storeId: number
  planogramId: number
  phone: string
  responsiblePerson: string
  email: string
  completeAddress: string
  scheduledDatetime: Date | null
  estimatedExecutionTime: string
  observation: string
}

export interface BudgetEmail {
  scheduledVisitId: number
  hourRate: number
  agencyId: number
}
