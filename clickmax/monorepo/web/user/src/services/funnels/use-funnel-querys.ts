import { useQuery } from '@tanstack/react-query'
import { funnelsRepository } from '@/repository/funnels-repository'
import { baseQueryOptions } from '@/shared/api/query-client'
import type { ShowFunnelRequest } from './funnels-contract'
import type { ShowTemplateFunnelRequest } from './funnels-template-contract'

export function useFunnelVerifyTokenQuery({ token }: { token: string }) {
  return useQuery({
    queryKey: ['verify-token', token],
    queryFn: () => funnelsRepository.verifyToken(token),
    ...baseQueryOptions,
  })
}

export function useShowFunnelQuery({ projectSlug, funnelSlug }: ShowFunnelRequest) {
  return useQuery({
    queryKey: ['show-funnel', projectSlug, funnelSlug],
    queryFn: () => funnelsRepository.show({ projectSlug, funnelSlug }),
    ...baseQueryOptions,
  })
}

export function useShowTemplateFunnelQuery({ funnelSlug }: ShowTemplateFunnelRequest) {
  return useQuery({
    queryKey: ['show-template-funnel', funnelSlug],
    queryFn: () => funnelsRepository.showTemplate({ funnelSlug }),
    ...baseQueryOptions,
  })
}
