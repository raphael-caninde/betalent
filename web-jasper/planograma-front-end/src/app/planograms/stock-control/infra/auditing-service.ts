import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClient } from '@/core/infra/http-client'

import type {
  ProductAuditChart,
  ProductAuditChartQueryParams,
  UpdateProductsRupture
} from '../model/models/auditing'

export const AuditingService = {
  getChart: async ({ planogramIds, storeIds, companyId }: ProductAuditChartQueryParams) => {
    try {
      const response = await HttpClient.get<{ data: ProductAuditChart }>(`/graph/product-audit`, {
        params: {
          store_ids: typeof storeIds === 'number' ? [storeIds] : storeIds,
          planogram_ids: typeof planogramIds === 'number' ? [planogramIds] : planogramIds,
          company_id_webjasper: companyId
        }
      })
      return response.data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  update: async (body: UpdateProductsRupture) => {
    const bodyFormatted = Array.from(body.products.entries()).map((product) => {
      return product[0]
    })
    try {
      const response = await HttpClient.patch<{ success: string }>(
        `product-planogram/out-of-stock`,
        { products: bodyFormatted }
      )

      return response.data.success
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}
