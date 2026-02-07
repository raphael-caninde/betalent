import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClientWithoutTenant } from '@/core/infra/http-client'

export const SupportService = {
  getSupports: async (): Promise<Support[]> => {
    try {
      const { data } = await HttpClientWithoutTenant.get<any[]>('/support')

      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}

export interface Support {
  id: number
  name: string
}
