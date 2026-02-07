import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { FiltersServiceWebjasper } from '@/core/infra/service/filters-service-webjasper'

export function useGetUsersFilter(params: ComputedRef) {
  return useQuery({
    queryKey: ['users-filter-admin', params],
    queryFn: () => FiltersServiceWebjasper.listUsers(toValue(params))
  })
}
