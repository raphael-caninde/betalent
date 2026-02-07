import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClient, HttpClientWithoutTenant } from '@/core/infra/http-client'
import { metaFromJson } from '@/core/model/models/meta'

import {
  type CompanyCreateFlagData,
  type CompanyFlag,
  type CompanyFlagQueryParams,
  type CompanyUpdateFlagData,
  type CompanyUpdateFlagImageData,
  flagFromJson
} from '../model/models/flag'

export const FlagService = {
  webjasper: {
    list: async (companyId: number, params?: CompanyFlagQueryParams) => {
      try {
        const { data } = await HttpClientWithoutTenant.get<{
          data: Record<string, any>[]
          meta: Record<string, any>
        }>(`/company/${companyId}/flag`, {
          params: {
            per_page: params?.perPage,
            page: params?.currentPage,
            order_by: params?.orderBy,
            order_direction: params?.orderDirection,
            ...params
          }
        })
        const flags = data.data.map((flag) => flagFromJson(flag))
        const meta = metaFromJson(data.meta)
        return { data: flags, meta }
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    delete: async (companyId: number, flagId: number) => {
      try {
        await HttpClientWithoutTenant.delete(`company/${companyId}/flag/${flagId}`)
        return 'Flag deleted'
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    create: async (companyId: number, flagData: CompanyCreateFlagData) => {
      try {
        const formData = new FormData()
        formData.append('image', flagData.image)
        formData.append('name', flagData.name)

        await HttpClientWithoutTenant.post(`company/${companyId}/flag`, flagData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        })
        return 'Flag created'
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    update: async (companyId: number, flagData: CompanyUpdateFlagData) => {
      try {
        await HttpClientWithoutTenant.patch(`company/${companyId}/flag/${flagData.id}`, {
          name: flagData.name
        })
        return 'Flag updated'
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    updateImage: async (companyId: number, flagData: CompanyUpdateFlagImageData) => {
      try {
        const formData = new FormData()
        formData.append('image', flagData.image)

        await HttpClientWithoutTenant.post(
          `company/${companyId}/flag/${flagData.id}/image`,
          formData,
          {
            headers: {
              'Content-Type': 'multipart/form-data'
            }
          }
        )
        return 'Flag image updated'
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    activate: async (companyId: number, flagId: number) => {
      try {
        await HttpClientWithoutTenant.patch(`company/${companyId}/flag/${flagId}/active`)
        return 'Flag activated'
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    deactivate: async (companyId: number, flagId: number) => {
      try {
        await HttpClientWithoutTenant.patch(`company/${companyId}/flag/${flagId}/inactive`)
        return 'Flag deactivated'
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    }
  },
  tenant: {
    list: async (params?: CompanyFlagQueryParams) => {
      try {
        const { data } = await HttpClient.get<{
          data: Record<string, any>[]
          meta: Record<string, any>
        }>(`/flag`, {
          params: {
            per_page: params?.perPage,
            page: params?.currentPage,
            order_by: params?.orderBy,
            order_direction: params?.orderDirection,
            ...params
          }
        })
        const flags = data.data.map((flag) => flagFromJson(flag))
        const meta = metaFromJson(data.meta)
        return { data: flags, meta }
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    getFlag: async (flagId: number, params?: CompanyFlagQueryParams) => {
      try {
        const { data } = await HttpClient.get<{ data: CompanyFlag[] }>(`/flag/${flagId}`, {
          params
        })
        return { data: flagFromJson(data.data) }
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    delete: async (flagId: number) => {
      try {
        await HttpClient.delete(`/flag/${flagId}`)
        return 'Flag deleted'
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    create: async (flagData: CompanyCreateFlagData) => {
      try {
        const formData = new FormData()
        formData.append('image', flagData.image)
        formData.append('name', flagData.name)

        await HttpClient.post('/flag', flagData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        })
        return 'Flag created'
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    update: async (flagData: CompanyUpdateFlagData) => {
      try {
        await HttpClient.patch(`/flag/${flagData.id}`, {
          name: flagData.name
        })
        return 'Flag updated'
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    updateImage: async (flagData: CompanyUpdateFlagImageData) => {
      try {
        const formData = new FormData()
        formData.append('image', flagData.image)

        await HttpClient.post(`/flag/${flagData.id}/image`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        })
        return 'Flag image updated'
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    deactivate: async (flagId: number) => {
      try {
        await HttpClient.patch(`/flag/${flagId}/inactive`)
        return 'Flag deactivated'
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    activate: async (flagId: number) => {
      try {
        await HttpClient.patch(`/flag/${flagId}/active`)
        return 'Flag activated'
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    }
  }
}
