import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { GroupService } from '../../infra/group-service'
import type { CompanyGroupQueryParams } from '../models/group'

export function useGetGroupsWebJasper(
  companyId: number,
  enabled: ComputedRef<boolean>,
  params?: ComputedRef<CompanyGroupQueryParams>
) {
  return useQuery({
    queryKey: ['groupsWebJasper', params],
    queryFn: () => GroupService.getGroupsWebJasper(companyId, toValue(params)),
    enabled: () => {
      return enabled?.value
    }
  })
}
