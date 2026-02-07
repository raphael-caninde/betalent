import axios from 'axios'

import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'

export const CompanyImagePublic = {
  getImage: async (tenantId: number): Promise<string | null> => {
    try {
      const response = await axios.get<{ data: string }>(
        `https://api-v2-staging.webjasper.com.br/api/v1/public/tenant/${tenantId}/company/image`
      )

      return response.data.data
    } catch (error) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}
