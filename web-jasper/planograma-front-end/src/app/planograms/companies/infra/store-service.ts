import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClient, HttpClientWithoutTenant } from '@/core/infra/http-client'
import { metaFromJson } from '@/core/model/models/meta'

import {
  type CompanyCreateStoreData,
  type CompanyStoreQueryParams,
  type CompanyUpdateStoreData,
  storeFromJson
} from '../model/models/store'

export const StoreService = {
  getStoresTenant: async (params?: CompanyStoreQueryParams) => {
    try {
      const { data } = await HttpClient.get<{
        data: Record<string, any>[]
        meta: Record<string, any>
      }>(`/store`, {
        params: {
          per_page: params?.perPage,
          page: params?.currentPage,
          order_by: params?.orderBy,
          order_direction: params?.orderDirection,
          ...params
        }
      })
      const stores = data.data.map((store) => storeFromJson(store))
      const meta = metaFromJson(data.meta)
      return { data: stores, meta }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  getStoresWebJasper: async (companyId: number, params?: CompanyStoreQueryParams) => {
    try {
      const { data } = await HttpClientWithoutTenant.get<{
        data: Record<string, any>[]
        meta: Record<string, any>
      }>(`/company/${companyId}/store`, {
        params: {
          per_page: params?.perPage,
          page: params?.currentPage,
          order_by: params?.orderBy,
          order_direction: params?.orderDirection,
          ...params
        }
      })
      const stores = data.data.map((store) => storeFromJson(store))
      const meta = metaFromJson(data.meta)
      return { data: stores, meta }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  createStoreTenant: async (storeData: CompanyCreateStoreData) => {
    try {
      const { data } = await HttpClient.post(
        '/store',
        {
          flag_id: storeData?.flagId,
          code_erp: storeData.codeERP,
          postal_code: storeData.postalCode,
          ...storeData
        },
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        }
      )
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  createStoreWebJasper: async (companyId: number, storeData: CompanyCreateStoreData) => {
    try {
      const { data } = await HttpClientWithoutTenant.post(
        `/company/${companyId}/store`,

        {
          flag_id: storeData?.flagId,
          code_erp: storeData.codeERP,
          postal_code: storeData.postalCode,
          ...storeData
        },
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        }
      )
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  activateStoreTenant: async (storeId: number) => {
    try {
      const { data } = await HttpClient.patch(`/store/${storeId}/active`)
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  activateStoreWebJasper: async (companyId: number, storeId: number) => {
    try {
      const { data } = await HttpClientWithoutTenant.patch(
        `company/${companyId}/store/${storeId}/active`
      )
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  deactivateStoreTenant: async (storeId: number) => {
    try {
      const { data } = await HttpClient.patch(`/store/${storeId}/inactive`)
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  deactivateStoreWebJasper: async (companyId: number, storeId: number) => {
    try {
      const { data } = await HttpClientWithoutTenant.patch(
        `company/${companyId}/store/${storeId}/inactive`
      )
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  getStoreTenant: async (storeId: number) => {
    try {
      const { data } = await HttpClient.get<{ data: Record<any, any> }>(`/store/${storeId}`)
      return { data: storeFromJson(data.data) }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  getStoreWebJasper: async (companyId: number, storeId: number) => {
    try {
      const { data } = await HttpClientWithoutTenant.get<{ data: Record<any, any> }>(
        `company/${companyId}/store/${storeId}`
      )
      return { data: storeFromJson(data.data) }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  updateStoreTenant: async (storeData: CompanyUpdateStoreData) => {
    try {
      const { data } = await HttpClient.patch(`/store/${storeData.id}`, {
        flag_id: storeData.flagId,
        code_erp: storeData.codeERP,
        postal_code: storeData.postalCode,
        ...storeData
      })
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  updateStoreWebJasper: async (companyId: number, storeData: CompanyUpdateStoreData) => {
    try {
      const { data } = await HttpClientWithoutTenant.patch(
        `company/${companyId}/store/${storeData.id}`,
        {
          flag_id: storeData.flagId,
          code_erp: storeData.codeERP,
          postal_code: storeData.postalCode,
          ...storeData
        }
      )
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  deleteStoreTenant: async (storeId: number) => {
    try {
      const { data } = await HttpClient.delete(`/store/${storeId}`)
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  deleteStoreWebJasper: async (companyId: number, storeId: number) => {
    try {
      const { data } = await HttpClientWithoutTenant.delete(`company/${companyId}/store/${storeId}`)
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}
