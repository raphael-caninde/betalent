import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClientWithoutTenant } from '@/core/infra/http-client'
import { metaFromJson } from '@/core/model/models/meta'

import {
  type AgencyChangeStatusParams,
  type AgencyDeleteParams,
  AgencyListFromJson,
  type AgencyParams,
  type AgencyRequestForm,
  type AgencyResponseList
} from '../model/models/agency-register'

export const AgencyService = {
  listAdmin: async ({ currentPage, orderBy, orderDirection, perPage, ...params }: AgencyParams) => {
    try {
      const { data } = await HttpClientWithoutTenant.get<{
        data: AgencyResponseList[]
        meta: Record<string, string | number>
      }>(`/agency`, {
        params: {
          current_page: currentPage,
          order_by: orderBy,
          order_direction: orderDirection,
          per_page: perPage,
          ...params
        }
      })
      const agencyRegister = data.data.map((agencyRegister) => {
        return AgencyListFromJson(agencyRegister)
      })

      return {
        data: agencyRegister,
        meta: metaFromJson(data.meta)
      }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  register: async ({ businessName, ...params }: AgencyRequestForm) => {
    try {
      const { data } = await HttpClientWithoutTenant.post(`/agency`, {
        business_name: businessName,
        ...params
      })

      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  changeStatus: async ({ agencyId, isActive }: AgencyChangeStatusParams) => {
    try {
      const { data } = await HttpClientWithoutTenant.patch(`agency/${agencyId}`, {
        is_active: isActive
      })
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  delete: async ({ agencyId }: AgencyDeleteParams) => {
    try {
      const { data } = await HttpClientWithoutTenant.delete(`agency/${agencyId}`)
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}
