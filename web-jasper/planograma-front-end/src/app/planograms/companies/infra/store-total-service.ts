import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClient, HttpClientWithoutTenant } from '@/core/infra/http-client'

export const StoreTotalService = {
  getStoreTotalTenant: async () => {
    try {
      const { data } = await HttpClient.get<{ data: any }>('/store/total')
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  getStoreTotalWebJasper: async (companyId: number) => {
    try {
      const { data } = await HttpClientWithoutTenant.get<{ data: any }>(
        `company/${companyId}/store/total`
      )
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}
