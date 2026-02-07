import { useQuery } from '@tanstack/react-query'
import { baseQueryOptions } from '@/shared/api/query-client'
import { userRepository } from '@/shared/api/user-repository'

export function useUserQuery() {
  return useQuery({
    queryKey: ['get-profile'],
    queryFn: userRepository.getProfile,
    ...baseQueryOptions,
  })
}
