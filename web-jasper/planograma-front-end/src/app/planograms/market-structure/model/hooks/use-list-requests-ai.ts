import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { MarketStructureService } from '../../infra/market-structure-service'

export function useListRequestsAI(
  params: ComputedRef<{
    tenantIds: number
    search?: string
    perPage?: number
    page?: number
    orderBy?: string
    orderDirection?: '' | 'asc' | 'desc'
    batchId?: string | null
  }>
) {
  return useQuery({
    queryKey: ['list-requests-ai', params],
    queryFn: () => MarketStructureService.listRequestsIA(toValue(params)),
    enabled: () => {
      return !!toValue(params)
    },
    refetchInterval: () => {
      return 10000
    }
  })
}
