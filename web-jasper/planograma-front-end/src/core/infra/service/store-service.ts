import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClient, HttpClientWithoutTenant } from '@/core/infra/http-client'
import type { Meta } from '@/core/model/models/meta'

export const StoreService = {
  list: async () => {
    try {
      const response = await HttpClient.get<{ data: { id: number; name: string; flag: string }[] }>(
        `/store`
      )
      return response.data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  listFlags: async () => {
    try {
      const response = await HttpClient.get<{ data: Array<string> }>(`/store/flags`)
      return response.data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  listAdmin: async ({
    perPage,
    companyId,
    paginate
  }: {
    perPage: string
    companyId: number
    paginate?: boolean
  }) => {
    try {
      const response = await HttpClientWithoutTenant.get<ListStoresResponse>(
        `/company/${companyId}/store`,
        {
          params: {
            per_page: perPage,
            paginate
          }
        }
      )
      return response.data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}

export interface ListStoresResponse {
  data: { id: number; name: string }[]
  meta: Meta
}
