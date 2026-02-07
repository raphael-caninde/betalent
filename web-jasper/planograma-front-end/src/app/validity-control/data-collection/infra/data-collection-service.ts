import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClient } from '@/core/infra/http-client'

export interface ProductsCollectionResponse {
  id: number
  product_client_id: string
  ean: string
  description: string
  category: string
  is_active: number
  order_by: number
}

export interface SaveCollectionProductParams {
  productId: number
  storeId: number
  quantity: number
  validity: string
  product: string
}

export const dataCollectionService = {
  products: async (ean: string) => {
    try {
      const { data } = await HttpClient.get<{ data: ProductsCollectionResponse[] }>(`/product`, {
        params: {
          ean: ean,
          paginate: false
        }
      })

      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  saveCollectProduct: async (params: SaveCollectionProductParams) => {
    try {
      const { data } = await HttpClient.post(`/validity`, {
        product_id: params.productId,
        store_id: params.storeId,
        quantity: params.quantity,
        validity_data: params.validity
      })

      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  exportProducts: async ({ productsIds }: { productsIds: number[] }) => {
    try {
      const { data } = await HttpClient.post(`/validity/export-product`, {
        product_validity_ids: productsIds
      })

      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },

  updateProductQuantity: async ({ productId, quantity }: UpdateProductQuantity) => {
    try {
      const { data } = await HttpClient.put(`/validity/${productId}`, { quantity })

      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  deleteProduct: async (productId: number) => {
    try {
      const { data } = await HttpClient.delete(`/validity/${productId}`)

      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}

export interface UpdateProductQuantity {
  productId: number
  quantity: number
}
