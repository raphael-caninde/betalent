import { DateTimeHelpers } from '@/core/infra/helpers/date-helpers'

export interface ExecutedVisitsSelectedOptions {
  companyId?: Array<number>
  planogramsIds?: Array<number>
  storeIds?: Array<number>
}

export interface ExecutedVisitResponse {
  id: number
  tenant_name: string
  store_name: string
  planogram_name: string
  complete_address: string
  scheduled_datetime: string
  estimated_execution_time: string
  status: string
  check_in: string
  check_out: string
  check_in_image: null
  check_out_image: null
}

export function executedVisitFromJson(json: Record<string, any>): ExecutedVisit {
  const checkIn = DateTimeHelpers.isoToLocateDateTimeString(json.check_in)
  const checkOut = DateTimeHelpers.isoToLocateDateTimeString(json.check_out)
  const scheduledDatetime = DateTimeHelpers.isoToLocateDateTimeString(json.scheduled_datetime)

  return {
    id: json.id,
    checkIn,
    completeAddress: json.complete_address,
    estimatedExecutionTime: json.estimated_execution_time,
    planogramName: json.planogram_name,
    scheduledDatetime,
    storeName: json.store_name,
    tenantName: json.tenant_name,
    checkInImage: json.check_in_image,
    checkOut,
    checkOutImage: json.check_out_image,
    status: json.status
  }
}

export interface ExecutedVisit {
  id: number
  tenantName: string
  storeName: string
  planogramName: string
  completeAddress: string
  scheduledDatetime: string
  estimatedExecutionTime: string
  status: string
  checkIn: string
  checkOut: string
  checkInImage: null
  checkOutImage: null
}

export interface ExecutedVisitsParams {
  tenantStoreIds?: Array<number>
  tenantPlanogramIds?: Array<number>
  search?: string
  currentPage?: number
  perPage?: number
  orderBy?: string
  orderDirection?: string
}
