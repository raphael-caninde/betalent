import { useQuery } from '@tanstack/react-query'
import { baseQueryOptions } from '@/shared/api/query-client'
import { userRepository } from '@/shared/api/user-repository'

// TODO: Duplicado - Verificar se é possível remover de entities e usar o do shared

export function useUserQuery() {
  return useQuery({
    queryKey: ['get-profile'],
    queryFn: userRepository.getProfile,
    ...baseQueryOptions,
  })
}
