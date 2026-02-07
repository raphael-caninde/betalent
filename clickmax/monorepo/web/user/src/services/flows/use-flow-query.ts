import type { GetSharedFlowParams } from '@clickmax/flows-sdk'
import { useQuery } from '@tanstack/react-query'
import { flowsRepository } from '@/repository/flows-repository'
import { baseQueryOptions } from '@/shared/api/query-client'

export function useFlowByIdQuery(flowId: string) {
  return useQuery({
    queryKey: ['get-list-flows', flowId],
    queryFn: () => flowsRepository.getFlowById(flowId),
    ...baseQueryOptions,
  })
}

export function useGetSharedFlowQuery(params?: GetSharedFlowParams) {
  return useQuery({
    queryKey: ['verify-token', params],
    queryFn: () => flowsRepository.getSharedFlow(params),
    ...baseQueryOptions,
  })
}
