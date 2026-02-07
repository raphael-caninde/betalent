import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClient } from '@/core/infra/http-client'
import { useFormatQueryParams } from '@/core/model/hooks/use-format-query-params'
import { metaFromJson } from '@/core/model/models/meta'

import { type ControlQueryParams } from '../model/models/control'

export interface TesteResponse {
  id: number
  user_id: number
  trade_id: number
  trade: {
    id: number
    key_id: string
    user_id: number
    classification_id: number
    eixo_x: string
    eixo_y: string
    width: string
    height: string
    text: string
    classification: string
    category: string
    store: string
    status: string
    store_floor: number
    shape: string
    border: string
    category_id: number
    deleted_at: string | null
    store_id: number
    floor_plan_id: string | null
  }
  value: number
  products: {
    group_1: {
      product_client_id: number
      name: string
    }[]
    group_2: {
      product_client_id: number
      name: string
    }[]
    group_3: {
      product_client_id: number
      name: string
    }[]
  }
  initial_trading_date: string
  trading_end_date: string
  initial_assembly_date: string
  final_assembly_date: string
  is_image_status: boolean
  approval_status: boolean
  comment: null | string
  feedback: null | string
  is_canceled: boolean
  store_ids: string[]
  mini_shelf_id: null | string
  category: null | string
  store: null | string
  start_execution_date: null | string
  end_execution_date: null | string
  start_negotiation_date: null | string
  end_negotiation_date: null | string
  file_path: null | string
  metadata: null | string
  created_at: string
  updated_at: string
  deleted_at: null | string
  initial_effective_date: null | string
  end_effective_date: null | string
  negotiation_value: null | string
  image_url: null | string
  supplier: {
    group_1: {
      id: number
      name: string
    }[]
    group_2: {
      id: number
      name: string
    }[]
    group_3: {
      id: number
      name: string
    }[]
  }
  items: {
    group_1: {
      id: number
      name: string
    }[]
    group_2: {
      id: number
      name: string
    }[]
    group_3: {
      id: number
      name: string
    }[]
  }
  observation: null | string
  observations: null | string
  status: string
}

export const ControlService = {
  list: async ({ statusControl, negotiationType, ...params }: ControlQueryParams) => {
    const queryParamsFormatted = useFormatQueryParams(params)

    try {
      const { data } = await HttpClient.get<{
        data: TesteResponse[]
        meta: Record<any, any>
        negotiation_type: string
      }>(`/trade/control`, {
        params: {
          ...queryParamsFormatted,
          negotiation_type: negotiationType,
          status: statusControl
        }
      })

      const meta = metaFromJson(data.meta)
      return {
        data: data.data,
        meta,
        negotiation_type: data.negotiation_type
      }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}
