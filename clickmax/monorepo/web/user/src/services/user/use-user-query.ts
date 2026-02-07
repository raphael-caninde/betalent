import { useQuery } from '@tanstack/react-query'
import { temisRepository } from '@/repository/temis-repository'
import { baseQueryOptions } from '@/shared/api/query-client'

export function useUserQuery() {
  return useQuery({
    queryKey: ['get-profile'],
    queryFn: temisRepository.getProfile,
    ...baseQueryOptions,
    retry: 0,
  })
}
