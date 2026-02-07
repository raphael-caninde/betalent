import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { MarketStructureService } from '../../infra/market-structure-service'
import type { ListMarketStructureParams } from '../models/market-acess'

export function useGetMarketStructure(
  params: ComputedRef<ListMarketStructureParams>,
  enabled: ComputedRef<boolean>
) {
  return useQuery({
    queryKey: ['market-structure', params],
    queryFn: () => MarketStructureService.list(toValue(params)),
    refetchOnWindowFocus: false,
    enabled: () => !!toValue(enabled)
  })
}
