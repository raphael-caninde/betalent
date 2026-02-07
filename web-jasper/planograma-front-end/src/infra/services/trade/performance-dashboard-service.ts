import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClient } from '@/core/infra/http-client'
import { metaFromJson } from '@/core/model/models/meta'
import {
  type PerformanceDashboardParams,
  type PerformanceDashboardResponse,
  performanceDashboardTableFromJson,
  type PerformanceDashboardTableResponse,
  performanceDashboardTradeFromJson
} from '@/infra/models/trade/performance-dashboard-models'

export const PerformanceDashboardService = {
  tenant: {
    list: async (params: PerformanceDashboardParams) => {
      const {
        statusControl: status,
        negotiationType: negotiation_type,
        storeId: store_id,
        userId: user_id,
        supplierId: supplier_id,
        periodType: period_type
      } = params
      try {
        const { data } = await HttpClient.get<{
          data: PerformanceDashboardResponse
          meta: Record<any, any>
        }>(`/trade/dashboard`, {
          params: { negotiation_type, status, store_id, user_id, supplier_id, period_type }
        })
        const dashboard = performanceDashboardTradeFromJson(data.data)
        const meta = metaFromJson(data.meta)
        return { data: dashboard, meta }
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    listNegotiations: async (params: PerformanceDashboardParams) => {
      const {
        perPage: per_page,
        paginate,
        orderBy: order_by,
        page,
        orderDirection: order_direction,
        negotiationType: negotiation_type,
        storeId: store_id,
        userId: user_id,
        statusControl: status,
        supplierId: supplier_id
      } = params

      try {
        const { data } = await HttpClient.get<{
          data: PerformanceDashboardTableResponse[]
          meta: Record<any, any>
        }>(`trade/dashboard/table-data`, {
          params: {
            per_page,
            paginate,
            order_by,
            page,
            order_direction,
            negotiation_type,
            store_id,
            user_id,
            supplier_id,
            status
          }
        })

        const dashboard = data.data.map((dashboard) => performanceDashboardTableFromJson(dashboard))

        const meta = metaFromJson(data.meta)
        return { data: dashboard, meta }
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    }
  },
  webjasper: {}
}
