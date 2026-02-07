import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClient } from '@/core/infra/http-client'
import { metaFromJson } from '@/core/model/models/meta'

import {
  planogramCommentFromJson,
  type PlanogramCommentQueryParams
} from '../model/models/planogram-comment'

export const PlanogramCommentService = {
  list: async ({
    perPage,
    currentPage,
    planogramIds,
    storeIds,
    orderBy,
    orderDirection,
    companyId,
    ...params
  }: PlanogramCommentQueryParams) => {
    try {
      const { data } = await HttpClient.get<{
        data: Record<string, any>[]
        meta: Record<string, any>
      }>(`/planogram-comment`, {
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

      const planogramComment = data.data.map((comment) => {
        return planogramCommentFromJson(comment)
      })
      const meta = metaFromJson(data.meta)

      return { data: planogramComment, meta }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}
