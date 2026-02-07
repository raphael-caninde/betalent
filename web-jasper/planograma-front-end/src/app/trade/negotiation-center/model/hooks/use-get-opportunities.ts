import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, type Ref, toValue } from 'vue'

import { OpportunyService } from '../../infra/opportuny-service'
import type { OpportunityQueryParams } from '../models/opportuny'

export function useGetOpportunities(
  params: ComputedRef<OpportunityQueryParams>,
  enabled?: Ref<boolean>
) {
  return useQuery({
    queryKey: ['opportunities', params],
    queryFn: () => OpportunyService.getAll(toValue(params)),
    enabled: () => {
      return enabled?.value ?? true
    }
  })
}
