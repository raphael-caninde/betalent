import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { StoreService } from '../../infra/store-service'
import type { CompanyStoreQueryParams } from '../models/store'

export function useGetStoresTenant(
  enabled: ComputedRef<boolean>,
  params?: ComputedRef<CompanyStoreQueryParams>
) {
  return useQuery({
    queryKey: ['storesTenant', params],
    queryFn: () => StoreService.getStoresTenant(toValue(params)),
    enabled: () => {
      return enabled?.value
    }
  })
}
