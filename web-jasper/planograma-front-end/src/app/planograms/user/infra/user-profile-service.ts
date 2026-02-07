import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClient, HttpClientWithoutTenant } from '@/core/infra/http-client'

import { type UserProfile, userTenantFromJson } from '../model/models/user-profile'

export const UserProfileService = {
  getUserProfile: async ({ userId }: { userId: number }) => {
    try {
      const { data } = await HttpClient.get<{ data: UserProfile }>(`/user/${userId}`)

      const dataFormatted = userTenantFromJson(data.data)

      return dataFormatted
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },

  updateUserProfile: async (params: any) => {
    const { userId, userData } = params

    try {
      const { data } = await HttpClient.patch<UserProfile>(`/user/${userId}`, {
        ...userData
      })

      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  webjasper: {
    list: async ({ userId, companyId }: { userId: number; companyId: number }) => {
      try {
        const { data } = await HttpClientWithoutTenant.get<{ data: UserProfile }>(
          `/company/${companyId}/users/${userId}`
        )

        const dataFormatted = userTenantFromJson(data.data)

        return dataFormatted
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    }
  }
}
