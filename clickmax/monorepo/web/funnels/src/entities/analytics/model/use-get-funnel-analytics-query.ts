import { useQuery } from '@tanstack/react-query'
import { baseQueryOptions } from '@/shared/api/query-client'
import type { GetFunnelAnalitycsInput } from '../api/analytics-repository.js'
import { analyticsRepository } from '../api/analytics-repository.js'

export function useGetFunnelAnalyticsQuery(input: GetFunnelAnalitycsInput, enabled = false) {
  return useQuery({
    queryKey: ['get-funnel-analytics', input.period],
    queryFn: () => analyticsRepository.getFunnel(input),
    ...baseQueryOptions,
    enabled,
  })
}
