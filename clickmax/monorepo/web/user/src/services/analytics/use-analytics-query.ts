import { useQuery } from '@tanstack/react-query'
import { analyticsRepository } from '@/repository/analytics-repository'
import { baseQueryOptions } from '@/shared/api/query-client'

export function useShowAnalyticsQuery({
  pages,
  projectSlug = undefined,
}: {
  pages: string
  projectSlug?: string
}) {
  return useQuery({
    queryKey: ['show-analytics', projectSlug, pages],
    queryFn: () => analyticsRepository.show({ pages, projectSlug }),
    ...baseQueryOptions,
  })
}
