import { useQuery } from '@tanstack/react-query'
import { productRepository } from '@/entities/product/api/product-repository'
import { isValidUuid } from '@/shared/lib/uuid-helpers'

export const getProductsQueryOptions = (projectId: string | null | undefined) => ({
  queryKey: ['get-products', projectId],
  queryFn: () => (projectId ? productRepository.getProducts({ projectId }) : undefined),
  enabled: isValidUuid(projectId),
})

export function useGetProductsQuery(projectId: string | null | undefined) {
  return useQuery(getProductsQueryOptions(projectId))
}
