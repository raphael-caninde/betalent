import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { FiltersServiceWebjasper } from '@/core/infra/service/filters-service-webjasper'

export function useGetCompaniesFilterAdmin(enabled: ComputedRef<boolean>) {
  return useQuery({
    queryKey: ['companies-filter-admin'],
    queryFn: FiltersServiceWebjasper.listCompanies,
    enabled: () => {
      return toValue(enabled)
    }
  })
}
