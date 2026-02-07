import { DateHelpers } from '@/core/infra/helpers/date-helpers'

export interface ValidatePlanogram {
  id: number
  store: number
  storeName: string
  observation: string | null
  sendAt: string | null
  name: string
  status: string
  flag: string
  createdAt: string
}

export function valdiatePlanogramFromJson(json: Record<string, any>): ValidatePlanogram {
  const sendAt = DateHelpers.formatDateCreatePlanogram(json.send_at)

  return {
    id: json.id,
    store: json.store,
    storeName: json.store_name,
    observation: json.observation,
    sendAt,
    name: json.name,
    status: json.status,
    flag: json.flag,
    createdAt: json.created_at
  }
}

export interface RevisionPlanogram {
  planogramId: number
  comment: string
}

export interface RejectPlanogram {
  planogramId: number
  reason: string
}

export interface ValidatePlanogramParams {
  page?: number
  perPage?: number
  search?: string
  storeIds?: Array<number>
  planogramIds?: Array<number>
  planogramId?: number
  status?: Array<string>
  orderBy?: string
  orderDirection?: string
  companyIdWebjasper?: number
}

export interface ValidatePlanogramFilter {
  companyId?: number
  planogramIds?: Array<number>
  storeIds?: Array<number>
}
