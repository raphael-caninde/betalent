import { useQuery } from '@tanstack/react-query'
import { funnelsRepository } from '@/repository/funnels-repository'
import { baseQueryOptions } from '@/shared/api/query-client'
import type { AnalyticsFunnelRequest, ListFunnelRequest } from './funnels-contract'

export function useListTemplateFunnelsQuery(params: Omit<ListFunnelRequest, 'projectSlug'>) {
  return useQuery({
    queryKey: ['get-list-template-funnels', params],
    queryFn: () => funnelsRepository.listTemplates(params),
    ...baseQueryOptions,
  })
}

export function useListFunnelsQuery(params: ListFunnelRequest) {
  return useQuery({
    queryKey: ['get-list-funnels', params],
    queryFn: () => funnelsRepository.listAll(params),
    ...baseQueryOptions,
  })
}

export function useAnalyticsFunnelsQuery({ projectSlug }: AnalyticsFunnelRequest) {
  return useQuery({
    queryKey: ['get-analytics-funnels', projectSlug],
    queryFn: () => funnelsRepository.analyticsAll({ projectSlug }),
    ...baseQueryOptions,
  })
}
