import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClient, HttpClientWithoutTenant } from '@/core/infra/http-client'

import {
  type CompanyCreateGroupData,
  type CompanyGroupQueryParams,
  groupFromJson
} from '../model/models/group'

export const GroupService = {
  getGroupsTenant: async (params?: CompanyGroupQueryParams) => {
    try {
      const { data } = await HttpClient.get<{
        data: Record<string, any>[]
      }>(`/group`, {
        params: {
          per_page: params?.perPage,
          page: params?.currentPage,
          order_by: params?.orderBy,
          order_direction: params?.orderDirection,
          ...params
        }
      })
      const groups = data.data.map((group) => groupFromJson(group))
      return { data: groups }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  getGroupsWebJasper: async (companyId: number, params?: CompanyGroupQueryParams) => {
    try {
      const { data } = await HttpClientWithoutTenant.get<{
        data: Record<string, any>[]
      }>(`company/${companyId}/group`, {
        params: {
          per_page: params?.perPage,
          page: params?.currentPage,
          order_by: params?.orderBy,
          order_direction: params?.orderDirection,
          ...params
        }
      })
      const groups = data.data.map((group) => groupFromJson(group))
      return { data: groups }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  createGroupTenant: async (groupData: CompanyCreateGroupData) => {
    try {
      const { data } = await HttpClient.post('/group', groupData)
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  createGroupWebJasper: async (companyId: number, groupData: CompanyCreateGroupData) => {
    try {
      const { data } = await HttpClientWithoutTenant.post(`company/${companyId}/group`, groupData)
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  activateGroupTenant: async (groupId: number) => {
    try {
      const { data } = await HttpClient.patch(`/group/${groupId}/active`)
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  activateGroupWebJasper: async (companyId: number, groupId: number) => {
    try {
      const { data } = await HttpClientWithoutTenant.patch(
        `company/${companyId}/group/${groupId}/active`
      )
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  deactivateGroupTenant: async (groupId: number) => {
    try {
      const { data } = await HttpClient.patch(`/group/${groupId}/inactive`)
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  deactivateGroupWebJasper: async (companyId: number, groupId: number) => {
    try {
      const { data } = await HttpClientWithoutTenant.patch(
        `company/${companyId}/group/${groupId}/inactive`
      )
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}
