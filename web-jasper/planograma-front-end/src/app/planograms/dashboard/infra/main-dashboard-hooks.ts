import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, type Ref, toValue } from 'vue'

import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'

import type { DashboardFilters, GetPlanogramsParams } from '../model/models/main-dashboard'
import { MainDashboardService } from './main-dashboard-service'

export function MainDashboardHooksFactory() {
  const { isWebjasper, isTenant } = useVerifyUserGroup()

  const useMainDashboard = {
    useGetPlanogram: (params: ComputedRef<GetPlanogramsParams>, enabled?: Ref<boolean>) => {
      return useQuery({
        queryKey: ['main-dashboard-planograms', params],
        queryFn: () =>
          isWebjasper.value
            ? MainDashboardService.webjasper.GET_PLANOGRAMS(toValue(params))
            : MainDashboardService.tenant.GET_PLANOGRAMS(toValue(params)),
        enabled: () => {
          return enabled?.value ?? true
        }
      })
    },
    useGetExecutedPlanogramChart: (params: ComputedRef<DashboardFilters>) => {
      return useQuery({
        queryKey: ['dashboard-executed-planogram-chart', params],
        queryFn: () =>
          isWebjasper.value
            ? MainDashboardService.webjasper.GET_EXECUTED_PLANOGRAM_CHART(toValue(params))
            : MainDashboardService.tenant.GET_EXECUTED_PLANOGRAM_CHART(toValue(params))
      })
    },
    useGetNotExecutedPlanogramChart: (params: ComputedRef<DashboardFilters>) => {
      return useQuery({
        queryKey: ['dashboard-not-executed-planogram-chart', params],
        queryFn: () =>
          isWebjasper.value
            ? MainDashboardService.webjasper.GET_NOT_EXECUTED_PLANOGRAM_CHART(toValue(params))
            : MainDashboardService.tenant.GET_NOT_EXECUTED_PLANOGRAM_CHART(toValue(params))
      })
    },
    useGetTotalPlanograms: (params: ComputedRef<DashboardFilters>, enabled?: Ref<boolean>) => {
      return useQuery({
        queryKey: ['dashboard-total-planograms', params],
        queryFn: () =>
          isWebjasper.value
            ? MainDashboardService.webjasper.GET_TOTAL_PLANOGRAMS(toValue(params))
            : MainDashboardService.tenant.GET_TOTAL_PLANOGRAMS(toValue(params)),
        enabled: () => {
          return enabled?.value ?? true
        }
      })
    },
    useGetOperationalEfficiency: (params: ComputedRef<DashboardFilters>) => {
      return useQuery({
        queryKey: ['dashboard-operational-efficiency', params],
        queryFn: () =>
          isWebjasper.value
            ? MainDashboardService.webjasper.GET_OPERATIONAL_EFFICIENCY(toValue(params))
            : MainDashboardService.tenant.GET_OPERATIONAL_EFFICIENCY(toValue(params))
      })
    },
    useGetExecutedPlanogram: (params: ComputedRef<DashboardFilters>) => {
      return useQuery({
        queryKey: ['dashboard-executed-planogram', params],
        queryFn: () =>
          isWebjasper.value
            ? MainDashboardService.webjasper.GET_EXECUTED_PLANOGRAMS(toValue(params))
            : MainDashboardService.tenant.GET_EXECUTED_PLANOGRAMS(toValue(params))
      })
    },
    useGetNotExecutedPlanogram: (params: ComputedRef<DashboardFilters>) => {
      return useQuery({
        queryKey: ['dashboard-not-executed-planogram', params],
        queryFn: () => MainDashboardService.tenant.GET_NOT_EXECUTED_PLANOGRAMS(toValue(params)),
        enabled: () => {
          return isTenant.value
        }
      })
    },
    useGetTotalCompanies: (params: ComputedRef<DashboardFilters>) => {
      return useQuery({
        queryKey: ['dashboard-total-companies', params],
        queryFn: () => MainDashboardService.webjasper.GET_TOTAL_COMPANIES(toValue(params)),
        enabled: () => {
          return isWebjasper.value
        }
      })
    },
    useGetTotalStores: (params: ComputedRef<DashboardFilters>) => {
      return useQuery({
        queryKey: ['dashboard-total-stores', params],
        queryFn: () => MainDashboardService.webjasper.GET_TOTAL_STORES(toValue(params)),
        enabled: () => {
          return isWebjasper.value
        }
      })
    }
  }

  return useMainDashboard
}
