import { useQuery } from '@tanstack/react-query'
import { baseQueryOptions } from '@/shared/api/query-client'
import { pageRepository } from '../api/page-repository.js'

export function useGetPageDetailsQuery(pageId: string | undefined) {
  return useQuery({
    queryKey: ['page', pageId],
    queryFn: () => pageRepository.getDetails(pageId!),
    enabled: !!pageId,
    ...baseQueryOptions,
  })
}
