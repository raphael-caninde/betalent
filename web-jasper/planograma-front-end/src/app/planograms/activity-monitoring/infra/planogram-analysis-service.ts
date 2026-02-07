import { DateHelpers } from '@/core/infra/helpers/date-helpers'
import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { numberIsZero } from '@/core/infra/helpers/number-is-zero'
import { HttpClientWithoutTenant } from '@/core/infra/http-client'
import { gondulaProductsFromJson } from '@/core/model/models/planogram-products'

import {
  analysisStatusFromJson,
  type ApprovePlanogram,
  type Planogram,
  type PlanogramAnalysisParams,
  planogramFromJson,
  type ReviewPlanogram
} from '../model/models/planogram-analysis'

export const PlanogramAnalysisService = {
  list: async (params: PlanogramAnalysisParams) => {
    const { storeId, supportId, companyId, period } = params
    const startDate = DateHelpers.localeToIsoDateString(period?.[0])
    const endDate = DateHelpers.localeToIsoDateString(period?.[1])

    try {
      const { data } = await HttpClientWithoutTenant.get<{
        analysis_status: any
        categories: Record<string, string>
        planograms: any
      }>(`/planogram-analysis`, {
        params: {
          tenant_id: numberIsZero(companyId),
          support_id: numberIsZero(supportId),
          store_id: numberIsZero(storeId),
          start_date: startDate,
          end_date: endDate
        }
      })

      const planograms: Planogram[] = data.planograms.map((planogram: any) => {
        planogram.products_planogram = planogram.products_planogram.map((product: any) => {
          return gondulaProductsFromJson(product)
        })
        return planogramFromJson(planogram)
      })

      const planogramsFormatted = planograms.map((planogram) => {
        return {
          ...planogram,
          gondola: {
            structure: planogram.structure,
            productsPlanogram: planogram.productsPlanogram
          }
        }
      })

      return {
        analysisStatus: analysisStatusFromJson(data.analysis_status),
        categories: data.categories,
        planograms: planogramsFormatted
      }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  approve: async ({ planogramId, storeId, tenantId }: ApprovePlanogram) => {
    try {
      const { data } = await HttpClientWithoutTenant.patch(
        `/planogram-analysis/approve/tenant/${tenantId}/store/${storeId}/planogram/${planogramId}`
      )
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  review: async ({ planogramId, storeId, tenantId, analysisObservation }: ReviewPlanogram) => {
    try {
      const { data } = await HttpClientWithoutTenant.post(
        `/planogram-analysis/revision/tenant/${tenantId}/store/${storeId}/planogram/${planogramId}`,
        { analisys_observation: analysisObservation }
      )
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}
