import { useQuery } from '@tanstack/vue-query'
import type { ComputedRef } from 'vue'

import { StoreService } from '../../infra/store-service'

export function useGetStoreTenant(storeId: number, enabled: ComputedRef<boolean>) {
  return useQuery({
    queryKey: ['storeTenant', storeId],
    queryFn: () => StoreService.getStoreTenant(storeId),
    enabled: () => {
      return enabled?.value
    }
  })
}
