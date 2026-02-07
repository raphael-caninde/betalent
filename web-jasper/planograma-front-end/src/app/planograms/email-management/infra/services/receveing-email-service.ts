import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClient, HttpClientWithoutTenant } from '@/core/infra/http-client'
import { metaFromJson } from '@/core/model/models/meta'

import type {
  CreateReceveingEmailTenant,
  CreateReceveingEmailWebjasper,
  GetReceveingEmailParams
} from '../models/receveing-email-models'
import { ReceveingEmailFromJson } from '../models/receveing-email-models'

export const ReceveingEmailService = {
  tenant: {
    list: async (params: GetReceveingEmailParams) => {
      const {
        orderBy: order_by,
        orderDirection: order_direction,
        perPage: per_page,
        page,
        search,
        storeId: store_id
      } = params

      try {
        const { data } = await HttpClient.get<{
          data: Record<string, any>[]
          meta: Record<string, any>
        }>(`/stockout-email`, {
          params: {
            page,
            order_by,
            order_direction,
            per_page,
            store_id,
            search
          }
        })

        const receveingEmail = data.data.map((email) => {
          return ReceveingEmailFromJson(email)
        })

        return { data: receveingEmail, meta: metaFromJson(data.meta) }
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    create: async (params: CreateReceveingEmailTenant) => {
      const { storeId, email, category, name } = params

      try {
        const { data } = await HttpClient.post(`/stockout-email`, {
          store_id: storeId,
          email,
          category,
          name
        })

        return data
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    disable: async (stockoutEmaiId: number) => {
      try {
        const { data } = await HttpClient.patch(`/stockout-email/${stockoutEmaiId}/desactive`)

        return data
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    active: async (stockoutEmaiId: number) => {
      try {
        const { data } = await HttpClient.patch(`/stockout-email/${stockoutEmaiId}/active`)

        return data
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    delete: async (stockoutEmaiId: number) => {
      try {
        const { data } = await HttpClient.delete(`/stockout-email/${stockoutEmaiId}`)

        return data
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    }
  },
  webjasper: {
    list: async (params: GetReceveingEmailParams) => {
      const {
        companyId: company_id,
        page,
        orderBy: order_by,
        orderDirection: order_direction,
        perPage: per_page,
        storeId: store_id,
        search
      } = params

      try {
        const { data } = await HttpClientWithoutTenant.get<{
          data: Record<string, any>[]
          meta: Record<string, any>
        }>(`/stockout-email`, {
          params: {
            company_id,
            store_id,
            page,
            order_by,
            order_direction,
            per_page,
            search
          }
        })

        const receveingEmail = data.data.map((email) => {
          return ReceveingEmailFromJson(email)
        })

        return { data: receveingEmail, meta: metaFromJson(data.meta) }
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    create: async (params: CreateReceveingEmailWebjasper) => {
      const { storeId, companyId, ...rest } = params
      try {
        const { data } = await HttpClientWithoutTenant.post(`/stockout-email`, {
          company_id: companyId,
          store_id: storeId,
          ...rest
        })

        return data
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    disable: async (stockoutEmaiId: number, companyId: number) => {
      try {
        const { data } = await HttpClientWithoutTenant.patch(
          `/stockout-email/${stockoutEmaiId}/desactive`,
          {
            company_id: companyId
          }
        )

        return data
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    active: async (stockoutEmaiId: number, companyId: number) => {
      try {
        const { data } = await HttpClientWithoutTenant.patch(
          `/stockout-email/${stockoutEmaiId}/active`,
          {
            company_id: companyId
          }
        )

        return data
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    delete: async (stockoutEmaiId: number, companyId: number) => {
      try {
        const { data } = await HttpClientWithoutTenant.delete(
          `/company/${companyId}/stockout-email/${stockoutEmaiId}`
        )

        return data
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    }
  }
}
