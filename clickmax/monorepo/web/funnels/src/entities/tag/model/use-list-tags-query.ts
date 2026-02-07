import { useQuery } from '@tanstack/react-query'
import { crmRepository } from '@/shared/api/crm-repository.js'
import { baseQueryOptions } from '@/shared/api/query-client'

export function useListTagsQuery() {
  return useQuery({
    queryKey: ['list-tags'],
    queryFn: crmRepository.listTags,
    ...baseQueryOptions,
  })
}
