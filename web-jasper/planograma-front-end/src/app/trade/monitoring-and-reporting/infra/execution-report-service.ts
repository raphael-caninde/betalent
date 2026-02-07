import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClient, HttpClientWithoutTenant } from '@/core/infra/http-client'
import { useFormatQueryParams } from '@/core/model/hooks/use-format-query-params'
import { metaFromJson } from '@/core/model/models/meta'

import {
  type EmailPayload,
  reportFromJson,
  type ReportQueryParams,
  type ReportResponse
} from '../model/models/report'

export const ReportService = {
  list: async ({ statusReport, negotiationType, ...params }: ReportQueryParams) => {
    const queryParamsFormatted = useFormatQueryParams(params)

    try {
      const { data } = await HttpClient.get<{
        data: ReportResponse[]
        operational_efficiency: number
        meta: Record<any, any>
        public_page_url: string
      }>(`/trade/execution-report`, {
        params: {
          ...queryParamsFormatted,
          negotiation_type: negotiationType,
          status: statusReport,
          paginate: false
        }
      })

      const report = data.data.map((report) => reportFromJson(report))

      const meta = metaFromJson(data.meta)
      const operationalEfficiency = data.operational_efficiency.toFixed(1)
      return { data: report, meta, operationalEfficiency, public_page_url: data.public_page_url }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  sendEmail: async (emailData: EmailPayload) => {
    try {
      const data = await HttpClient.post('trade/execution-report/send-email', {
        email: emailData.email,
        message: emailData.message,
        public_page_url: emailData.retailMediaItemsPublicUrl
      })
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  getReportPublic: async (publicUrl: string) => {
    try {
      const { data } = await HttpClientWithoutTenant.get<{
        data: ReportResponse[]
        operational_efficiency: number
      }>(`/${publicUrl}`)
      const report = data.data.map((report) => reportFromJson(report))
      const operationalEfficiency = data.operational_efficiency.toFixed(1)

      return { data: report, operationalEfficiency }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}
