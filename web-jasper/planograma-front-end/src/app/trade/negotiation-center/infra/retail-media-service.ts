import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClient, HttpClientWithoutTenant } from '@/core/infra/http-client'
import { useFormatQueryParams } from '@/core/model/hooks/use-format-query-params'
import { metaFromJson } from '@/core/model/models/meta'

import {
  type RetailMediaCreate,
  type RetailMediaCreateItems,
  retailMediaFromJson,
  retailMediaItemFromJson,
  type RetailMediaQueryParams,
  type RetailMediaResponse,
  type RetailMediaUpdate,
  type RetailNegotiation,
  type SendRetailMediaEmail
} from '../model/models/retail-media'
export const RetailMediaService = {
  getAll: async ({
    currentPage,
    orderBy,
    orderDirection,
    perPage,
    initialDate,
    finalDate,
    ...params
  }: RetailMediaQueryParams) => {
    try {
      const { data } = await HttpClient.get<{
        data: RetailMediaResponse[]
        meta: Record<any, any>
      }>('/trade/retail-media', {
        params: {
          per_page: perPage,
          page: currentPage,
          order_by: orderBy,
          order_direction: orderDirection,
          initial_effective_date: initialDate,
          end_effective_date: finalDate,
          ...params
        }
      })
      const retailMedia = data.data.map((retail) => retailMediaFromJson(retail))
      const meta = metaFromJson(data.meta)
      return { data: retailMedia, meta }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  create: async (retailMedia: RetailMediaCreate): Promise<{ id: number }> => {
    try {
      const { data } = await HttpClient.post('/trade/retail-media', {
        category: retailMedia.category,
        supplier_id: Number(retailMedia.supplierId),
        initial_effective_date: retailMedia.initialEffectiveDate,
        end_effective_date: retailMedia.endEffectiveDate
      })

      return { id: data.data.id }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  update: async (retailMediaId: number, retailMedia: RetailMediaUpdate) => {
    try {
      const response = await HttpClient.patch(`/trade/retail-media/${retailMediaId}`, {
        category: retailMedia.category,
        initial_effective_date: retailMedia.initialEffectiveDate,
        end_effective_date: retailMedia.endEffectiveDate,
        items: retailMedia.items
      })
      return response.data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  delete: async (retailMediaId: number) => {
    try {
      const response = await HttpClient.delete(`/trade/retail-media/${retailMediaId}`)
      return response.data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  createItems: async (retailMediaId: number, retailMedia: RetailMediaCreateItems) => {
    try {
      const response = await HttpClient.post(
        `/trade/retail-media/${retailMediaId}/retail-media-items`,
        { items: retailMedia }
      )
      return response.data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  getRetailMediaItems: async (retailMediaId: number, params?: any) => {
    const queryParamsFormatted = params ? useFormatQueryParams(params) : {}
    try {
      const { data } = await HttpClient.get<{
        data: Record<string, any>[]
        meta: Record<string, any>
        negotiation_value: string
        public_page_url: string
      }>(`/trade/retail-media/${retailMediaId}/retail-media-items`, {
        params: queryParamsFormatted
      })
      const items = data.data.map((item) => retailMediaItemFromJson(item))
      const meta = metaFromJson(data.meta)
      return {
        data: items,
        meta,
        negotiationValue: data.negotiation_value,
        publicPageUrl: data.public_page_url
      }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  deleteRetailMediaItems: async (retailMediaId: number, ids: number[]) => {
    try {
      const response = await HttpClient.delete(
        `/trade/retail-media/${retailMediaId}/retail-media-items`,
        { params: { ids } }
      )
      return response.data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  sendRetailMediaEmail: async (sendEmail: SendRetailMediaEmail) => {
    try {
      const data = await HttpClient.post('/trade/retail-media/send-email', {
        message: sendEmail.message,
        public_page_url: sendEmail.publicPageUrl,
        email: sendEmail.email
      })
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  getRetailMediaPublicItem: async (retailMediaId: string) => {
    try {
      const { data } = await HttpClientWithoutTenant.get<{
        data: Record<string, any>[]
        reatil_media: RetailNegotiation
      }>(`/${retailMediaId}`)

      const items = data.data.map((item) => retailMediaItemFromJson(item))

      return { data: items, reatil_media: data.reatil_media }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}
