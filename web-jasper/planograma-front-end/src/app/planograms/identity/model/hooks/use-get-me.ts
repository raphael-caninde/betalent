import { type UndefinedInitialQueryOptions, useQuery, useQueryClient } from '@tanstack/vue-query'

import { baseQueryOptions } from '@/core/infra/query-client'

import { IdentityService } from '../../infra/identity-service'

export const baseGetMeOptions = {
  queryKey: ['me'],
  queryFn: IdentityService.me,
  ...baseQueryOptions
} satisfies UndefinedInitialQueryOptions

export async function eunsureUserData() {
  const queryClient = useQueryClient()
  const user = await queryClient.ensureQueryData(baseGetMeOptions)
  return user
}

export function useGetMe() {
  return useQuery(baseGetMeOptions)
}
