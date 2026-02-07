import { useQuery } from '@tanstack/vue-query'
import { computed, type ComputedRef, type Ref, toValue } from 'vue'

import type { ReportTypeOption } from '@/app/trade/monitoring-and-reporting/pages/execution-validation/components/validate-execution-table.vue'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'

import { getErrorFromAxios } from '../helpers/get-error-from-axios'
import { HttpClient, HttpClientWithoutTenant } from '../http-client'

export const ExportDataService = {
  webjasper: {
    export: async (params: ExportDataParams) => {
      try {
        const { data } = await HttpClientWithoutTenant.get<ExportDataResponse>('/export', {
          params: {
            ...params
          }
        })

        return data
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    }
  },
  tenant: {
    export: async (params: ExportDataParams) => {
      try {
        const { data } = await HttpClient.get<ExportDataResponse>('/export', {
          params: {
            ...params
          }
        })

        return data
      } catch (error: unknown) {
        const errorMessage = getErrorFromAxios(error)
        throw new Error(errorMessage)
      }
    }
  }
}

export const ExportDataHooks = {
  webjasper: {
    useExportData: (params: ComputedRef<ExportDataParams>) => {
      const { isWebjasper } = useVerifyUserGroup()

      return useQuery({
        queryKey: ['export-data', params],
        queryFn: () => ExportDataService.webjasper.export(toValue(params)),
        enabled: isWebjasper.value
      })
    }
  },
  tenant: {
    useExportData: (params: ComputedRef<ExportDataParams>) => {
      const { isTenant } = useVerifyUserGroup()

      return useQuery({
        queryKey: ['export-data', params],
        queryFn: () => ExportDataService.tenant.export(toValue(params)),
        enabled: isTenant.value
      })
    }
  }
}

export function ExportDataHooksFactory() {
  const { isWebjasper } = useVerifyUserGroup()

  const useExportData = {
    useExportData: (
      type: TypeOfExport,
      exportable: Exportable,
      enabled: Ref<boolean>,
      params?: ComputedRef<ExportDataParams>
    ) => {
      const paramsFormatted = computed(() => {
        return { type, exportable, ...toValue(params) }
      })

      return useQuery({
        queryKey: ['export-data', params],
        queryFn: () =>
          isWebjasper.value
            ? ExportDataService.webjasper.export(toValue(paramsFormatted))
            : ExportDataService.tenant.export(toValue(paramsFormatted)),
        enabled: () => {
          return toValue(enabled)
        }
      })
    }
  }

  return useExportData
}

export interface ExportDataParams {
  company_id?: number
  tenant_ids?: number[]
  store_id?: number
  planogram_id?: number
  store_ids?: number[]
  planogram_ids?: number[]
  product_validity_ids?: number[]
  report_type?: ReportTypeOption
  categories?: string[]
  sections?: string[]
  subsections?: string[]
  groups?: string[]
  subgroups?: string[]
  search?: string
}

export type Exportable =
  | 'planograms'
  | 'planograms_validation'
  | 'contracts'
  | 'negotiation_trade'
  | 'retail_media_items'
  | 'retail_media'
  | 'classifications'
  | 'dashboard'
  | 'product_planograms'
  | 'product_validity'
  | 'execution'
  | 'bank_image'
  | 'control'
  | 'manage_planograms'
  | 'planogram_comments'
  | 'planograms_rejections'
  | 'product_planograms_parametrization'
  | 'database_products'
  | 'market_structure'
  | 'planograms_validation_table'
export type TypeOfExport = 'csv' | 'xlsx'

export interface ExportDataResponse {
  status: string
  message: string
  download_url: string
  file_name: string
  timestamp: string
}
