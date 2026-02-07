import { DateHelpers, TimeHelpers } from '@/core/infra/helpers/date-helpers'
import { metaFromJson } from '@/core/model/models/meta'
import useHTTP from '@/infra/services'

import {
  type BudgetEmail,
  requestedVisitsAdminFromJson,
  type RequestedVisitsParams,
  type ScheduleVisit
} from '../../../models/planogram/scheduled-visits/requested-visits-models'

export function RequestedVisitsService(isWebjasper: boolean) {
  const { GET, POST, PUT } = useHTTP(isWebjasper)

  return {
    getAllRequestedVisits: async (params: RequestedVisitsParams) => {
      const url = `/scheduled-visit/requested`

      const { data } = await GET<{
        data: Record<string, any>[]
        meta: Record<string, any>
      }>(url, params)

      const requestedVisits = data.data.map((requestedVisit) => {
        return requestedVisitsAdminFromJson(requestedVisit)
      })

      return { data: requestedVisits, meta: metaFromJson(data.meta) }
    },
    scheduleVisit: async (body: ScheduleVisit) => {
      const bodyFormatted = formatScheduleVisit(body)
      const url = `/scheduled-visit`

      const { data } = await POST(url, bodyFormatted)

      return data
    },
    sendAgencyEmail: async (scheduledVisitId: number) => {
      const url = `/scheduled-visit/${scheduledVisitId}/agency-email`

      const { data } = await PUT(url, {})

      return data
    },
    sendBudgetEmail: async (body: BudgetEmail) => {
      const { scheduledVisitId, agencyId: agency_id, hourRate: hour_rate } = body
      const url = `/scheduled-visit/${scheduledVisitId}/budget`

      const { data } = await PUT(url, { hour_rate, agency_id })

      return data
    }
  }
}

function formatScheduleVisit(body: ScheduleVisit) {
  const {
    storeId,
    planogramId,
    responsiblePerson: responsible_person,
    scheduledDatetime,
    estimatedExecutionTime: estimated_execution_time,
    completeAddress: complete_address,
    ...rest
  } = body
  const isoDate = DateHelpers.localeToIsoDateString(scheduledDatetime!.toString())
  const time = TimeHelpers.isoToLocaleTimeString(scheduledDatetime!.toString())
  const scheduled_datetime = `${isoDate} ${time}`
  const store_id = storeId.toString()
  const planogram_id = planogramId.toString()

  return {
    complete_address,
    estimated_execution_time,
    responsible_person,
    scheduled_datetime,
    store_id,
    planogram_id,
    ...rest
  }
}
