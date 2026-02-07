import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import {
  type CategoryParams,
  FiltersServiceWebjasper
} from '@/core/infra/service/filters-service-webjasper'

export function useGetCategoriesFilterAdmin(params: ComputedRef<CategoryParams>) {
  return useQuery({
    queryKey: ['categories-filter-admin', params],
    queryFn: () => FiltersServiceWebjasper.listCategories(toValue(params)),
    enabled: () => {
      const paramsToValue = toValue(params)
      return !!paramsToValue.companyId
    }
  })
}
