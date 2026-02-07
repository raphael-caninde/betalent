import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { PlanogramsService } from '@/core/infra/service/planograms-service'

import type { PlanogramMountQueryParams } from '../models/planograms'

export function useGetPlanogramsMount(params: ComputedRef<PlanogramMountQueryParams>) {
  return useQuery({
    queryKey: ['planogram-mount', params],
    queryFn: () => PlanogramsService.mount(toValue(params)),
    enabled: () => {
      return !!toValue(params).planogramId
    }
  })
}
