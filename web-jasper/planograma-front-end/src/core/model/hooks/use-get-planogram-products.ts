import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, type Ref, toValue } from 'vue'

import { PlanogramsService } from '@/core/infra/service/planograms-service'

import type { PlanogramProductsQueryParams } from '../models/planogram-products'

export function useGetPlanogramProducts(
  params: ComputedRef<PlanogramProductsQueryParams>,
  enabled?: Ref<boolean>
) {
  return useQuery({
    queryKey: ['planograms-products', params],
    queryFn: () => PlanogramsService.listProducts(toValue(params)),
    enabled: () => {
      return enabled?.value ?? true
    }
  })
}
