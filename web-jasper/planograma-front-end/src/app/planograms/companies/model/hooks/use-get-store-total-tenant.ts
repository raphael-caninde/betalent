import { useQuery } from '@tanstack/vue-query'
import type { ComputedRef } from 'vue'

import { StoreTotalService } from '../../infra/store-total-service'

export function useGetStoreTotalTenant(enabled: ComputedRef<boolean>) {
  return useQuery({
    queryKey: ['storeTotalTenant'],
    queryFn: () => StoreTotalService.getStoreTotalTenant(),
    enabled: () => {
      return enabled?.value
    }
  })
}
