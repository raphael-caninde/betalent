import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { UserProfileService } from '../../infra/user-profile-service'

export function useGetUserProfile(
  userId: ComputedRef<{ userId: number }>,
  enabled: ComputedRef<boolean>
) {
  return useQuery({
    queryKey: ['list-user-profile-tenant', userId],
    queryFn: () => UserProfileService.getUserProfile(toValue(userId)),
    enabled: () => {
      return toValue(enabled)
    }
  })
}
