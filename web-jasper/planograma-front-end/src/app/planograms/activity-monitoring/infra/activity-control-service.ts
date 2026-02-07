import { DateHelpers } from '@/core/infra/helpers/date-helpers'
import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClientWithoutTenant } from '@/core/infra/http-client'

import {
  activityControlItemsFromJson,
  type ActivityControlParams,
  type ActivityControlResponse
} from '../model/models/activity-control'

export const ActivityControlService = {
  list: async ({ period, supportId, tenantId, storeId, sort }: ActivityControlParams) => {
    try {
      const startDate = DateHelpers.localeToIsoDateString(period?.[0])
      const endDate = DateHelpers.localeToIsoDateString(period?.[1])

      const { data } = await HttpClientWithoutTenant.get<ActivityControlResponse>(
        `/activity-control`,
        {
          params: {
            end_date: endDate,
            start_date: startDate,
            support_id: supportId,
            tenant_id: tenantId,
            store_id: storeId,
            order_by: sort
          }
        }
      )

      const activityControl = data.itens.map((item) => {
        return activityControlItemsFromJson(item)
      })
      return { itens: activityControl, totalTimeWebjasper: data.totalTimeWebjasper }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}
