import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClient, HttpClientWithoutTenant } from '@/core/infra/http-client'
import { metaFromJson } from '@/core/model/models/meta'

import type {
  AccessProfileParams,
  AccessProfiles,
  AccessProfilesGetOneResponse,
  AccessProfilesResponse,
  ActiveAccessProfile,
  CreateAccessProfile,
  DeleteAccessProfile,
  GetOneAccessProfile,
  InactiveAccessProfile
} from '../../models/planogram/access-profile'

export const AccessProfilesService = {
  tenant: {
    list: async () => {
      try {
        const { data } = await HttpClient.get<{
          data: AccessProfilesResponse[]
          meta: Record<any, any>
        }>('/group')

        const dataFormatted: AccessProfiles[] = data.data.map(({ is_active, ...rest }) => {
          return { isActive: is_active, ...rest }
        })

        return { data: dataFormatted, meta: metaFromJson(data.meta) }
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    get_one_access_profile: async (params: GetOneAccessProfile) => {
      const { groupId } = params

      try {
        const { data } = await HttpClient.get<{
          data: AccessProfilesGetOneResponse
          meta: Record<any, any>
        }>(`/group/${groupId}`)

        return { data, meta: metaFromJson(data.meta) }
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    active: async (params: ActiveAccessProfile) => {
      const { groupId } = params

      try {
        const { data } = await HttpClient.patch(`/group/${groupId}/active`)

        return data
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    inactive: async (params: InactiveAccessProfile) => {
      const { groupId } = params

      try {
        const { data } = await HttpClient.patch(`/group/${groupId}/inactive`)

        return data
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    create: async (params: CreateAccessProfile) => {
      const { name } = params
      try {
        const { data } = await HttpClient.post(`/group`, { name })

        return data
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    delete: async (params: DeleteAccessProfile) => {
      const { groupId } = params

      try {
        const { data } = await HttpClient.delete(`/group/${groupId}`)

        return data
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    }
  },
  webjasper: {
    list: async (params: AccessProfileParams) => {
      const { companyId } = params

      try {
        const { data } = await HttpClientWithoutTenant.get<{
          data: AccessProfilesResponse[]
          meta: Record<any, any>
        }>(`/company/${companyId}/group`)

        const dataFormatted: AccessProfiles[] = data.data.map(({ is_active, ...rest }) => {
          return { isActive: is_active, ...rest }
        })

        return { data: dataFormatted, meta: metaFromJson(data.meta) }
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    get_one_access_profile: async (params: GetOneAccessProfile) => {
      const { groupId, companyId } = params

      try {
        const { data } = await HttpClientWithoutTenant.get<{
          data: AccessProfilesGetOneResponse
          meta: Record<any, any>
        }>(`/company/${companyId}/group/${groupId}`)

        return { data, meta: metaFromJson(data.meta) }
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    inactive: async (params: InactiveAccessProfile) => {
      const { companyId, groupId } = params

      try {
        const { data } = await HttpClientWithoutTenant.patch(
          `/company/${companyId}/group/${groupId}/inactive`
        )

        return data
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    active: async (params: ActiveAccessProfile) => {
      const { companyId, groupId } = params

      try {
        const { data } = await HttpClientWithoutTenant.patch(
          `/company/${companyId}/group/${groupId}/active`
        )

        return data
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    create: async (params: CreateAccessProfile) => {
      const { companyId, name } = params
      try {
        const { data } = await HttpClientWithoutTenant.post(`/company/${companyId}/group`, { name })

        return data
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    delete: async (params: DeleteAccessProfile) => {
      const { companyId, groupId } = params

      try {
        const { data } = await HttpClientWithoutTenant.delete(
          `/company/${companyId}/group/${groupId}`
        )

        return data
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    }
  }
}
