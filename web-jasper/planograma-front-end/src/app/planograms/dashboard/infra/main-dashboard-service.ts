import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClient, HttpClientWithoutTenant } from '@/core/infra/http-client'
import { useFormatQueryParams } from '@/core/model/hooks/use-format-query-params'
import { metaFromJson } from '@/core/model/models/meta'
import { planogramFromJson } from '@/core/model/models/planograms'

import type {
  DashboardFilters,
  ExecutedPlanogramsChartResponseTenant,
  ExecutedPlanogramsChartResponseWebjasper,
  GetPlanogramsParams,
  NotExecutedPlanogramsChartResponseWebjasper,
  OperationalEfficiencyResponseTenant,
  PlanogramsExecutedResponseTenant,
  PlanogramsNotExecutedChartResponseTenant,
  PlanogramsNotExecutedResponseTenant,
  TotalCompaniesResponseWebjasper,
  TotalExecutedPlanogramsResponseWebjasper,
  TotalPlanogramsResponseTenant,
  TotalPlanogramsResponseWebjasper,
  TotalStoresResponseWebjasper
} from '../model/models/main-dashboard'

export const MainDashboardService = {
  webjasper: {
    GET_PLANOGRAMS: async (queryParams: GetPlanogramsParams) => {
      const queryParamsFormatted = useFormatQueryParams(queryParams)
      try {
        const { data } = await HttpClientWithoutTenant.get<{
          data: Record<any, any>[]
          meta: Record<any, any>
        }>(`/dashboard/planograms`, {
          params: { ...queryParamsFormatted, company_ids: [queryParams.companyId] }
        })

        const planograms = data.data.map((planogram) => planogramFromJson(planogram))
        return { data: planograms, meta: metaFromJson(data.meta) }
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    GET_EXECUTED_PLANOGRAM_CHART: async (params: DashboardFilters) => {
      const queryParamsFormatted = useFormatQueryParams(params)
      try {
        const { data } = await HttpClientWithoutTenant.get<{
          data: ExecutedPlanogramsChartResponseWebjasper[]
        }>(`/dashboard/planogram-executed-graph`, {
          params: { ...queryParamsFormatted, company_ids: [params.companyId] }
        })
        return data
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    GET_NOT_EXECUTED_PLANOGRAM_CHART: async (params: DashboardFilters) => {
      const queryParamsFormatted = useFormatQueryParams(params)

      try {
        const { data } = await HttpClientWithoutTenant.get<{
          data: NotExecutedPlanogramsChartResponseWebjasper
        }>(`/dashboard/planogram-not-executed-graph`, {
          params: { ...queryParamsFormatted, company_ids: [params.companyId] }
        })

        return data
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    GET_TOTAL_PLANOGRAMS: async (params: DashboardFilters) => {
      const queryParamsFormatted = useFormatQueryParams(params)

      try {
        const { data } = await HttpClientWithoutTenant.get<{
          total: TotalPlanogramsResponseWebjasper
        }>(`/dashboard/planograms-total`, {
          params: { ...queryParamsFormatted, company_ids: [params.companyId] }
        })
        return data.total
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    GET_OPERATIONAL_EFFICIENCY: async (params: DashboardFilters) => {
      const queryParamsFormatted = useFormatQueryParams(params)

      try {
        const { data } = await HttpClientWithoutTenant.get<{
          total: number
        }>(`/dashboard/planograms-efficiency`, {
          params: { ...queryParamsFormatted, company_ids: [params.companyId] }
        })

        return data.total
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    GET_EXECUTED_PLANOGRAMS: async (params: DashboardFilters) => {
      const queryParamsFormatted = useFormatQueryParams(params)

      try {
        const { data } = await HttpClientWithoutTenant.get<{
          total: TotalExecutedPlanogramsResponseWebjasper
        }>(`/dashboard/planograms-executed`, {
          params: { ...queryParamsFormatted, company_ids: [params.companyId] }
        })
        return data.total
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    GET_TOTAL_COMPANIES: async (params: DashboardFilters) => {
      const queryParamsFormatted = useFormatQueryParams(params)

      try {
        const { data } = await HttpClientWithoutTenant.get<{
          total: TotalCompaniesResponseWebjasper
        }>(`/dashboard/companies`, {
          params: { ...queryParamsFormatted, company_ids: [params.companyId] }
        })
        return data.total
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    GET_TOTAL_STORES: async (params: DashboardFilters) => {
      const queryParamsFormatted = useFormatQueryParams(params)
      try {
        const { data } = await HttpClientWithoutTenant.get<{
          total: TotalStoresResponseWebjasper
        }>(`/dashboard/stores`, {
          params: { ...queryParamsFormatted, company_ids: [params.companyId] }
        })
        return data.total
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    }
  },
  tenant: {
    GET_PLANOGRAMS: async ({ initialDate, finalDate, ...params }: GetPlanogramsParams) => {
      const initialDateFormatted = initialDate?.toLocaleDateString('en-CA')
      const finalDateFormatted = finalDate?.toLocaleDateString('en-CA')

      const queryParams = useFormatQueryParams({ ...params })

      try {
        const response = await HttpClient.get<{
          data: Record<string, any>[]
          meta: Record<string, any>
        }>(`/planogram`, {
          params: {
            initial_date: initialDateFormatted,
            final_date: finalDateFormatted,
            ...queryParams
          }
        })
        const planograms = response.data.data.map((planogram) => planogramFromJson(planogram))
        const meta = metaFromJson(response.data.meta)
        return { data: planograms, meta }
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    GET_EXECUTED_PLANOGRAM_CHART: async (params: DashboardFilters) => {
      const queryParamsFormatted = useFormatQueryParams(params)

      try {
        const { data } = await HttpClient.get<{ data: ExecutedPlanogramsChartResponseTenant[] }>(
          `/planogram/executed-graph`,
          {
            params: { ...queryParamsFormatted, company_ids: [params.companyId] }
          }
        )
        return data
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    GET_NOT_EXECUTED_PLANOGRAM_CHART: async (params: DashboardFilters) => {
      const queryParamsFormatted = useFormatQueryParams(params)

      try {
        const { data } = await HttpClient.get<{ data: PlanogramsNotExecutedChartResponseTenant }>(
          `/planogram/not-executed-graph`,
          {
            params: { ...queryParamsFormatted, company_ids: [params.companyId] }
          }
        )
        return data
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    GET_TOTAL_PLANOGRAMS: async (params: DashboardFilters) => {
      const queryParamsFormatted = useFormatQueryParams(params)

      try {
        const { data } = await HttpClient.get<{ total: TotalPlanogramsResponseTenant }>(
          `/planogram/total`,
          {
            params: { ...queryParamsFormatted, company_ids: [params.companyId] }
          }
        )
        return data.total
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    GET_OPERATIONAL_EFFICIENCY: async (params: DashboardFilters) => {
      const queryParamsFormatted = useFormatQueryParams(params)

      try {
        const { data } = await HttpClient.get<OperationalEfficiencyResponseTenant>(
          `/planogram/efficiency`,
          {
            params: { ...queryParamsFormatted, company_ids: [params.companyId] }
          }
        )
        return data.operational_efficiency
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    GET_EXECUTED_PLANOGRAMS: async (params: DashboardFilters) => {
      const queryParamsFormatted = useFormatQueryParams(params)
      try {
        const { data } = await HttpClient.get<{ total: PlanogramsExecutedResponseTenant }>(
          `/planogram/executed`,
          {
            params: { ...queryParamsFormatted, company_ids: [params.companyId] }
          }
        )
        return data.total
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    },
    GET_NOT_EXECUTED_PLANOGRAMS: async (params: DashboardFilters) => {
      const queryParamsFormatted = useFormatQueryParams(params)

      try {
        const { data } = await HttpClient.get<{ total: PlanogramsNotExecutedResponseTenant }>(
          `/planogram/not-executed`,
          {
            params: { ...queryParamsFormatted, company_ids: [params.companyId] }
          }
        )
        return data.total
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    }
  }
}
