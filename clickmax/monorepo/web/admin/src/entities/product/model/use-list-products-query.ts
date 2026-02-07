import type { GetProductsBody } from '@clickmax/admin-sdk'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { adminRepository } from '@/shared/api/admin-repository'

export function useListProductsQuery(payload: GetProductsBody) {
  return useQuery({
    queryKey: ['list-products', payload],
    queryFn: () => adminRepository.getProducts(payload),
    placeholderData: keepPreviousData,
  })
}
