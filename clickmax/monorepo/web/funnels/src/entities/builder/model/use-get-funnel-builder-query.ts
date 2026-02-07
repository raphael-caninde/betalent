import { useQuery } from '@tanstack/react-query'
import { baseQueryOptions } from '@/shared/api/query-client'
import { funnelBuilderRepository } from '../../../shared/api/funnel-builder-repository.js'

export function getFunnelBuilderQueryOptions(funnelId: string) {
  return {
    queryKey: ['get-funnel-builder', funnelId],
    queryFn: () => funnelBuilderRepository.getFunnel(funnelId),
    ...baseQueryOptions,
  }
}

export function useGetFunnelBuilderQuery(funnelId: string) {
  return useQuery(getFunnelBuilderQueryOptions(funnelId))
}
