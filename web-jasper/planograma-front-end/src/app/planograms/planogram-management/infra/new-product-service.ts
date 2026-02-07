import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClient } from '@/core/infra/http-client'

import type { NewProductsQueryParams } from '../model/models/new-product'

export const NewProductService = {
  list: async ({ storeId, companyId }: NewProductsQueryParams) => {
    try {
      const { data } = await HttpClient.get<{ data: NewProductsResponse[] }>(`/product/new`, {
        params: { store_id: storeId, company_id_webjasper: companyId }
      })

      const newProducts = data.data.map((product) => {
        return newProductsFromJson(product)
      })
      return newProducts
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}

export interface NewProducts {
  days: number
  id: number
  productClientId: string
  ean: string
  productRegistratrionDate: string
  planogramId: number
}

export interface NewProductsResponse {
  days: number
  id: number
  product_client_id: string
  ean: string
  product_registratrion_date: string
  planogram_id: number
}

export function newProductsFromJson(json: NewProductsResponse): NewProducts {
  return {
    days: json.days,
    id: json.id,
    productClientId: json.product_client_id,
    ean: json.ean,
    productRegistratrionDate: json.product_registratrion_date,
    planogramId: json.planogram_id
  }
}
