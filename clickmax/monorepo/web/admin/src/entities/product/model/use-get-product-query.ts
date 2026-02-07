import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { adminRepository } from '@/shared/api/admin-repository'

export function useGetProductQuery(id: string) {
  return useQuery({
    queryKey: ['product', id],
    queryFn: () => adminRepository.getProduct(id),
    placeholderData: keepPreviousData,
  })
}
