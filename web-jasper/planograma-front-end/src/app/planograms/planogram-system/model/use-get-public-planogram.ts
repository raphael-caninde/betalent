import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import {
  type PlanogramSystemParams,
  PlanogramSystemService
} from '../infra/planogram-system-service'

export function useGetPublicPlanogram(params: ComputedRef<PlanogramSystemParams>) {
  return useQuery({
    queryKey: ['public-planogram', params],
    queryFn: () => PlanogramSystemService.publicPlanogram(toValue(params))
  })
}
