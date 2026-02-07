import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { MarketStructureService } from '../../infra/market-structure-service'
import type { ResponseAIParams } from '../models/market-acess'

export function useGetResponseAI(
  params: ComputedRef<ResponseAIParams>,
  refetch: ComputedRef<boolean>
) {
  return useQuery({
    queryKey: ['market-structure', params],
    queryFn: () => MarketStructureService.listResponseAI(toValue(params)),
    enabled: () => {
      return !!toValue(params).batchId
    },
    refetchInterval: () => {
      return toValue(refetch) ? 10000 : undefined
    },
    refetchOnWindowFocus: false
  })
}
