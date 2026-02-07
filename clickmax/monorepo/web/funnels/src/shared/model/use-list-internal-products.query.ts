import { useQuery } from '@tanstack/react-query'
import { productRepository } from '@/shared/api/product-repository'
import { baseQueryOptions } from '@/shared/api/query-client'

export function useListInternalProductsQuery() {
  return useQuery({
    queryKey: ['products'],
    queryFn: () => productRepository.getInternalProducts(),
    ...baseQueryOptions,
  })
}
