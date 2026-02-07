import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { MarketStructureService } from '../../infra/market-structure-service'
import type { GenerateListParams } from '../models/market-acess'

export function useGenerateMarketStructure(params: ComputedRef<GenerateListParams>) {
  return useQuery({
    queryKey: ['generate-market-structure', params],
    queryFn: () => MarketStructureService.generateList(toValue(params))
  })
}
