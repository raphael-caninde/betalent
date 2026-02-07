import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClientWithoutTenant } from '@/core/infra/http-client'
import { metaFromJson } from '@/core/model/models/meta'
import { planogramAdminFromJson } from '@/core/model/models/planograms'

import type {
  ManagePlanogramsChangeStatusParams,
  ManagePlanogramsListParams,
  ManagePlanogramsRegisterRequestParams
} from '../model/models/manage-planograms'

export const ManagePlanogramsService = {
  listAdmin: async ({
    storeIds,
    tenantId,
    perPage,
    currentPage,
    planogramsIds,
    orderBy,
    orderDirection,
    search,
    ...params
  }: ManagePlanogramsListParams) => {
    try {
      const response = await HttpClientWithoutTenant.get<{
        data: Record<string, any>[]
        meta: Record<string, any>
      }>(`/planogram/tenant/${tenantId}/stores`, {
        params: {
          per_page: perPage,
          page: currentPage,
          planogram_ids: planogramsIds,
          order_by: orderBy,
          order_direction: orderDirection,
          search: search,
          store_ids: storeIds,
          ...params
        }
      })

      const planograms = response.data.data.map((planogram) => planogramAdminFromJson(planogram))
      const meta = metaFromJson(response.data.meta)

      return { data: planograms, meta }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  changeStatus: async ({ planogramId, tenantId, active }: ManagePlanogramsChangeStatusParams) => {
    try {
      const { data } = await HttpClientWithoutTenant.patch(
        `planogram/${planogramId}/tenant/${tenantId}/status`,
        {
          status: active
        }
      )
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  register: async ({ tenantId, planogramId, name }: ManagePlanogramsRegisterRequestParams) => {
    try {
      const { data } = await HttpClientWithoutTenant.patch(
        `/planogram/${planogramId}/tenant/${tenantId}/update`,
        {
          name
        }
      )
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },

  delete: async ({ planogramId, tenantId }: { planogramId: number; tenantId: number }) => {
    try {
      const { data } = await HttpClientWithoutTenant.delete(
        `/planogram/${planogramId}/tenant/${tenantId}/delete`
      )
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}
