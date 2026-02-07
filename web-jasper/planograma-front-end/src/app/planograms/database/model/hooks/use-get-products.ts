import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { ProductService } from '@/app/planograms/database/infra/product-service'

import type { ProductQueryParams } from '../models/produts'

export function useGetProducts(params: ComputedRef<ProductQueryParams>) {
  return useQuery({
    queryKey: ['products', params],
    queryFn: () => ProductService.list(toValue(params))
  })
}
