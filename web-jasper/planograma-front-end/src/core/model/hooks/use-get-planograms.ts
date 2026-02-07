import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { PlanogramsService } from '@/core/infra/service/planograms-service'

import type { PlanogramsQueryParams } from '../models/planograms'

export function useGetPlanograms(
  params: ComputedRef<PlanogramsQueryParams>,
  enabled: ComputedRef<boolean>
) {
  return useQuery({
    queryKey: ['dashboard-planograms', params],
    queryFn: () => {
      return PlanogramsService.list(toValue(params))
    },
    enabled: () => {
      return toValue(enabled)
    }
  })
}
