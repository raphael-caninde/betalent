import {
  productFromJson,
  type ProductQueryParams
} from '@/app/planograms/database/model/models/produts'
import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClientWithoutTenant } from '@/core/infra/http-client'

export const ProductService = {
  list: async (params: ProductQueryParams) => {
    const {
      companyId,
      storeIds: store_ids,
      categories,
      subCategories: sections,
      segments: subsections,
      subSegments: groups,
      typeProduct: subgroups,
      perPage: per_page,
      orderBy: order_by,
      search,
      page,
      orderDirection: order_direction
    } = params
    try {
      const { data } = await HttpClientWithoutTenant.get<{
        data: Record<string, any>[]
        meta: Record<string, any>
      }>(`products/${companyId}/all`, {
        params: {
          per_page,
          page,
          order_by,
          order_direction,
          search,
          categories,
          sections,
          subsections,
          groups,
          subgroups,
          store_ids
        }
      })
      const products = data.data.map((product) => productFromJson(product))
      return { data: products, meta: data.meta }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}
