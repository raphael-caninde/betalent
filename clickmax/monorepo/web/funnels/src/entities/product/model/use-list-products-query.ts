import type { GetProductsParams } from '@clickmax/products-sdk'
import { useQuery } from '@tanstack/react-query'
import { productRepository } from '@/shared/api/product-repository'
import { baseQueryOptions } from '@/shared/api/query-client'

export function useListProductsQuery(params: GetProductsParams) {
  return useQuery({
    queryKey: ['products', params],
    queryFn: () => productRepository.getProducts(params),
    ...baseQueryOptions,
  })
}
