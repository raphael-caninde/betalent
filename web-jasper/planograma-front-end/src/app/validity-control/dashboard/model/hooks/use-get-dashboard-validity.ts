import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { dashboardValidityControlService } from '../../infra/dashboard-validity-control-service'
import type { TotalExpiredProductsParams } from '../models/dashboard-validity-control'

export function useGetDashboardValidityControl(
  params: ComputedRef<TotalExpiredProductsParams>,
  enabled?: ComputedRef<boolean>
) {
  return useQuery({
    queryKey: ['get-dashboard-validity-control', params],
    queryFn: () => dashboardValidityControlService.listDashboardData(toValue(params)),
    enabled: () => {
      return toValue(enabled)
    }
  })
}
