import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { FiltersServiceTenant } from '@/core/infra/service/filters-service-tenant'

export function useGetStoresFilterTenant(enabled: ComputedRef<boolean>) {
  return useQuery({
    queryKey: ['stores-filter-tenant'],
    queryFn: FiltersServiceTenant.stores,
    enabled: () => {
      return toValue(enabled)
    }
  })
}
