import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { dashboardValidityControlService } from '../../infra/dashboard-validity-control-service'
import type { TotalExpiredProductsParams } from '../models/dashboard-validity-control'

export function useGetDashboardTotalExpiredProducts(
  params: ComputedRef<TotalExpiredProductsParams>,
  enabled?: ComputedRef<boolean>
) {
  return useQuery({
    queryKey: ['get-total-products-expired', params],
    queryFn: () => dashboardValidityControlService.lisTotalExpiredProducts(toValue(params)),
    enabled: () => {
      return toValue(enabled)
    }
  })
}
