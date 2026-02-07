import { useQuery } from '@tanstack/react-query'
import { baseQueryOptions } from '@/shared/lib/query-client'
import { userRepository } from '../api/user-repository'

export function useGetUserQuery() {
  return useQuery({
    queryKey: ['get-user'],
    queryFn: userRepository.getUser,
    ...baseQueryOptions,
  })
}
