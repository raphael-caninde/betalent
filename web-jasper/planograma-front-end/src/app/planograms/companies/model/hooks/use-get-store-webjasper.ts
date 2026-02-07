import { useQuery } from '@tanstack/vue-query'
import type { ComputedRef } from 'vue'

import { StoreService } from '../../infra/store-service'

export function useGetStoreWebJasper(
  companyId: number,
  storeId: number,
  enabled: ComputedRef<boolean>
) {
  return useQuery({
    queryKey: ['storeWebJasper', storeId],
    queryFn: () => StoreService.getStoreWebJasper(companyId, storeId),
    enabled: () => {
      return enabled?.value
    }
  })
}
