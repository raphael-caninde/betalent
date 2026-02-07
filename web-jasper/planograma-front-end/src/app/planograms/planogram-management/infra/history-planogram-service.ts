import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClient } from '@/core/infra/http-client'
import { metaFromJson } from '@/core/model/models/meta'

import {
  historyPlanogramFromJson,
  type HistoryPlanogramQueryParams
} from '../model/models/history-planogram'

export const HistoryPlanogramService = {
  list: async ({
    perPage,
    currentPage,
    planogramIds,
    storeIds,
    orderBy,
    orderDirection,
    companyId,
    ...params
  }: HistoryPlanogramQueryParams) => {
    try {
      const response = await HttpClient.get<{
        data: Record<string, any>[]
        meta: Record<string, any>
      }>(`/planogram-rejection`, {
        params: {
          per_page: perPage,
          page: currentPage,
          planogram_ids: planogramIds,
          store_ids: storeIds,
          order_by: orderBy,
          order_direction: orderDirection,
          company_id_webjasper: companyId,
          ...params
        }
      })
      const rejectPlanogram = response.data.data.map((planogram) => {
        return historyPlanogramFromJson(planogram)
      })
      return {
        data: rejectPlanogram,
        meta: metaFromJson(response.data.meta)
      }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}
