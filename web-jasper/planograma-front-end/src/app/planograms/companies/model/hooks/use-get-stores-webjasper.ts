import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { StoreService } from '../../infra/store-service'
import type { CompanyStoreQueryParams } from '../models/store'

export function useGetStoresWebJasper(
  companyId: number,
  enabled: ComputedRef<boolean>,
  params?: ComputedRef<CompanyStoreQueryParams>
) {
  return useQuery({
    queryKey: ['storesWebJasper', params],
    queryFn: () => StoreService.getStoresWebJasper(companyId, toValue(params)),
    enabled: () => {
      return enabled?.value
    }
  })
}
