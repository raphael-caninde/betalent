import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClient } from '@/core/infra/http-client'

import {
  type ProductManagementQueryParams,
  type ProductManagementResponse
} from '../model/models/product'

export const ProductManagementService = {
  list: async (queryParams: ProductManagementQueryParams = {}) => {
    try {
      const { data } = await HttpClient.get<{
        data: ProductManagementResponse[]
        meta: Record<string, any>
      }>(`/validity`, {
        params: {
          store_id: queryParams?.storeId,
          categories: queryParams?.categories,
          is_exported: queryParams?.isExported,
          initial_date: queryParams?.initialDate,
          final_date: queryParams?.finalDate,
          search: queryParams.search,
          status: queryParams?.status,
          per_page: queryParams.perPage,
          page: queryParams.page,
          order_by: queryParams.orderBy,
          order_direction: queryParams.orderDirection
        }
      })
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}
