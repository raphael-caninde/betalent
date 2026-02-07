export interface ApprovedAndRefusedSelectedOptions {
  companyId?: Array<number>
  planogramsIds?: Array<number>
  storeIds?: Array<number>
}

export interface ApprovedAndRefusedVisitsParams {
  tenantStoreIds?: Array<number>
  tenantPlanogramIds?: Array<number>
  search?: string
  page?: number
  perPage?: number
  orderBy?: string
  orderDirection?: string
}

export interface AcceptBudgetBody {
  agreedToTerms: boolean
  scheduledVisitId: number
}

export function approvedAndRefusedVisitsFromJson(
  json: Record<string, any>
): ApprovedAndRefusedVisits {
  return {
    id: json.id,
    agencyId: json.agency_id,
    completeAddress: json.complete_address,
    createdAt: json.created_at,
    estimatedExecutionTime: json.estimated_execution_time,
    hourRate: json.hour_rate,
    phone: json.phone,
    agency: json.agency,
    planogramName: json.planogram_name,
    responsiblePerson: json.responsible_person,
    scheduledDatetime: json.scheduled_datetime,
    status: json.status,
    storeName: json.store_name,
    tenantName: json.tenant_name,
    accepedAt: json.acceped_at,
    agencyName: json.agency_name,
    isBudgetSent: json.is_budget_sent,
    isEmailSent: json.is_email_sent,
    link: json.link,
    rejeitedAt: json.rejeited_at,
    total: json.total
  }
}

export interface ApprovedAndRefusedVisitsResponse {
  id: number
  agency_id: number
  tenant_name: string
  store_name: string
  planogram_name: string
  complete_address: string
  responsible_person: string
  phone: string
  scheduled_datetime: string
  estimated_execution_time: string
  hour_rate: string
  agency_name: string
  is_email_sent: boolean
  is_budget_sent: boolean
  created_at: string
  status: string
  agency: {
    id: number
    name: string
    cnpj: string
    email: string
    is_active: number
    created_at: string
    updated_at: string
    deleted_at: null
  }
  acceped_at: null | string
  rejeited_at: string
  link: null | string
  total: number
}

export interface ApprovedAndRefusedVisits {
  id: number
  agencyId: number
  tenantName: string
  storeName: string
  planogramName: string
  completeAddress: string
  responsiblePerson: string
  phone: string
  scheduledDatetime: string
  estimatedExecutionTime: string
  hourRate: string
  agencyName: string
  isEmailSent: boolean
  agency: {
    id: number
    name: string
    cnpj: string
    email: string
    is_active: number
    created_at: string
    updated_at: string
    deleted_at: null
  }
  isBudgetSent: boolean
  createdAt: string
  status: string
  accepedAt: null | string
  rejeitedAt: string
  link: null | string
  total: number
}

export interface ApprovedAndRefusedFilter {
  companyId?: number
  planogramIds?: Array<number>
  storeIds?: Array<number>
}
