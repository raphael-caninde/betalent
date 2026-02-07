import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import type { PerformanceDashboardParams } from '@/infra/models/trade/performance-dashboard-models'
import { PerformanceDashboardService } from '@/infra/services/trade/performance-dashboard-service'

export function PerformanceDashboardFactory() {
  const { isTenant } = useVerifyUserGroup()

  const usePerformanceDashboard = {
    useGet: (params: ComputedRef<PerformanceDashboardParams>) => {
      return useQuery({
        queryKey: ['performance-dashboard', params],
        queryFn: () => PerformanceDashboardService.tenant.list(toValue(params)),
        enabled: () => {
          return isTenant.value
        }
      })
    },
    useGetNegotiations: (params: ComputedRef<PerformanceDashboardParams>) => {
      return useQuery({
        queryKey: ['performance-dashboard-negotiations', params],
        queryFn: () => PerformanceDashboardService.tenant.listNegotiations(toValue(params)),
        enabled: () => {
          return isTenant.value
        }
      })
    }
  }
  return usePerformanceDashboard
}
