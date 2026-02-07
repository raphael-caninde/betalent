import { useQuery } from '@tanstack/react-query'
import { crmRepository } from '@/shared/api/crm-repository.js'
import { baseQueryOptions } from '@/shared/api/query-client'

export function useGetTagQuery(id: string) {
  return useQuery({
    queryKey: ['get-tag', id],
    queryFn: () => crmRepository.getTag(id),
    ...baseQueryOptions,
  })
}
