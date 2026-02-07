import { DateTimeHelpers } from '@/core/infra/helpers/date-helpers'

export interface CheckInBody {
  image: File
  scheduledVisitId: number
}

export interface CheckOutBody {
  image: File
  scheduledVisitId: number
  checkOutObservation: string
}

export function checkInAndCheckoutOutFromJson(
  json: CheckInAndCheckOutResponse
): CheckInAndCheckOut {
  const scheduledDatetime = DateTimeHelpers.isoToLocateDateTimeString(json.scheduled_datetime)

  const checkIn =
    json.check_in !== null
      ? DateTimeHelpers.isoToLocateDateTimeString(json.check_in)
      : json.check_in

  const checkOut =
    json.check_out !== null
      ? DateTimeHelpers.isoToLocateDateTimeString(json.check_out)
      : json.check_out

  return {
    id: json.id,
    checkIn,
    checkOut,
    completeAddress: json.complete_address,
    estimatedExecutionTime: json.estimated_execution_time,
    phone: json.phone,
    planogramName: json.planogram_name,
    responsiblePerson: json.responsible_person,
    scheduledDatetime,
    storeName: json.store_name,
    tenantName: json.tenant_name,
    total: json.total,
    planogramId: Number(json.tenant_planogram_id)
  }
}

export interface CheckInAndCheckOut {
  id: number
  tenantName: string
  storeName: string
  planogramName: string
  completeAddress: string
  responsiblePerson: string
  phone: string
  scheduledDatetime: string
  estimatedExecutionTime: string
  checkIn: null | string
  checkOut: null | string
  total: number
  planogramId: number
}

export interface CheckInAndCheckOutResponse {
  id: number
  tenant_name: string
  store_name: string
  planogram_name: string
  complete_address: string
  responsible_person: string
  phone: string
  scheduled_datetime: string
  estimated_execution_time: string
  check_in: null | string
  check_out: null | string
  total: number
  tenant_planogram_id: string
}
