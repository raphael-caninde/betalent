import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { NewProductService } from '../../infra/new-product-service'
import type { NewProductsQueryParams } from '../models/new-product'

export const NewProductsHooks = {
  useGetNewProducts: (params: ComputedRef<NewProductsQueryParams>) => {
    return useQuery({
      queryKey: ['new-products', params],
      queryFn: () => NewProductService.list(toValue(params))
    })
  }
}
