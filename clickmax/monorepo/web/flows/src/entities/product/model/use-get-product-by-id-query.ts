import { useQuery } from '@tanstack/react-query'
import { productRepository } from '@/entities/product/api/product-repository'
import { isValidUuid } from '@/shared/lib/uuid-helpers'

export const getProductByIdQueryOptions = (productId: string | null | undefined) => ({
  queryKey: ['get-product-by-id', productId],
  queryFn: () => (productId ? productRepository.getProduct(productId) : undefined),
  enabled: isValidUuid(productId),
})

export function useGetProductByIdQuery(productId: string | null | undefined) {
  return useQuery(getProductByIdQueryOptions(productId))
}
