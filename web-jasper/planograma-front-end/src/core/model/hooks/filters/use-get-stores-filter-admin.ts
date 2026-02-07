import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { FiltersServiceWebjasper } from '@/core/infra/service/filters-service-webjasper'

export function useGetStoresFilterAdmin(params: ComputedRef) {
  return useQuery({
    queryKey: ['stores-filter-admin', params],
    queryFn: () => FiltersServiceWebjasper.listStores(toValue(params)),
    enabled: () => !!toValue(params)?.companyId
  })
}
