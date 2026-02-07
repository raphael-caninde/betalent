import { useQuery } from '@tanstack/react-query'
import { baseQueryOptions } from '@/shared/api/query-client'
import type { ListDomainsParams } from '../api/domain-repository.js'
import { domainRepository } from '../api/domain-repository.js'

export function useListDomainsQuery(params: ListDomainsParams) {
  return useQuery({
    queryKey: ['list-domains', params],
    queryFn: () => domainRepository.list(params),
    ...baseQueryOptions,
  })
}
