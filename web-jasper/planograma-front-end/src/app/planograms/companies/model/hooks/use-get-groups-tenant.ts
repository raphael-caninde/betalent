import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { GroupService } from '../../infra/group-service'
import type { CompanyGroupQueryParams } from '../models/group'

export function useGetGroupsTenant(
  enabled: ComputedRef<boolean>,
  params?: ComputedRef<CompanyGroupQueryParams>
) {
  return useQuery({
    queryKey: ['groupsTenant', params],
    queryFn: () => GroupService.getGroupsTenant(toValue(params)),
    enabled: () => {
      return enabled?.value
    }
  })
}
