import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClient } from '@/core/infra/http-client'
import { useFormatQueryParams } from '@/core/model/hooks/use-format-query-params'
import { metaFromJson } from '@/core/model/models/meta'

import {
  negotiationFromJson,
  type NegotiationsQueryParams,
  type NegotiationsResponse,
  type NegotiationUpdate
} from '../model/models/negotiation'

export const TradeControlService = {
  list: async (queryParams: NegotiationsQueryParams) => {
    const queryParamsFormatted = useFormatQueryParams(queryParams)
    try {
      const { data } = await HttpClient.get<{
        data: NegotiationsResponse[]
        meta: Record<any, any>
      }>(`/trade/negotiation`, {
        params: { ...queryParamsFormatted }
      })

      const negotiations = data.data.map((negotiation) => negotiationFromJson(negotiation))
      const meta = metaFromJson(data.meta)
      return { data: negotiations, meta }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  update: async (negotiationData: NegotiationUpdate) => {
    try {
      const data = await HttpClient.patch(
        `trade/negotiation/executions/${negotiationData.id}/validate`,
        {
          status: negotiationData.status,
          validation_comment: negotiationData.validation_comment
        }
      )
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}
