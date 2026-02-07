import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClient } from '@/core/infra/http-client'

import type { UpdateProductsParameterization } from '../model/models/parameterization'

export const ParameterizationService = {
  update: async (body: UpdateProductsParameterization) => {
    let bodyFormatted

    if (body.grouped === 0) {
      bodyFormatted = Array.from(body.products.entries()).map((product) => {
        return { product_planogram_id: product[0], back: product[1] }
      })
    } else {
      bodyFormatted = Array.from(body.products.entries()).map((product) => {
        return { product_client_id: product[0], back: product[1] }
      })
    }

    try {
      const response = await HttpClient.patch<{ success: string }>(
        `product-planogram/parametrization`,
        { planogram_ids: body.planogramIds, products: bodyFormatted }
      )
      return response.data.success
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}
