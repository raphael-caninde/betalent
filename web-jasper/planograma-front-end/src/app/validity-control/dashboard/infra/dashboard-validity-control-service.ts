import { DateHelpers } from '@/core/infra/helpers/date-helpers'
import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClient } from '@/core/infra/http-client'

import type {
  DashboardValidityControlResponse,
  TotalExpiredProductsParams,
  TotalExpiredProductsResponse
} from '../model/models/dashboard-validity-control'

export const dashboardValidityControlService = {
  listDashboardData: async (params: TotalExpiredProductsParams) => {
    try {
      const { data } = await HttpClient.get<{ data: DashboardValidityControlResponse }>(
        '/validity/dashboard',
        {
          params: {
            store_id: params?.storeId,
            ean: params?.ean,
            start_date: DateHelpers.localeToIsoDateString(params?.period?.[0]),
            end_date: DateHelpers.localeToIsoDateString(params?.period?.[1]),
            status: params?.statusColor
          }
        }
      )

      return data.data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },

  lisTotalExpiredProducts: async (params: TotalExpiredProductsParams) => {
    try {
      const { data } = await HttpClient.get<{ data: TotalExpiredProductsResponse }>(
        '/validity/dashboard/total-expired-products',
        {
          params: {
            store_id: params.storeId,
            ean: params.ean,
            status: params.statusColor,
            period_type: params.periodType
          }
        }
      )

      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}
