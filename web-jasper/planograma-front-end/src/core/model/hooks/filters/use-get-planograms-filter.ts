import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { FiltersServiceWebjasper } from '@/core/infra/service/filters-service-webjasper'

export function useGetPlanogramsFilter(params: ComputedRef) {
  return useQuery({
    queryKey: ['planograms-filter-admin', params],
    queryFn: () => FiltersServiceWebjasper.listPlanograms(toValue(params)),
    enabled: () => {
      return !!toValue(params).companyId
    }
  })
}
