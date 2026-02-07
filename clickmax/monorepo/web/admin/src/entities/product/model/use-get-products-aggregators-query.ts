import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { adminRepository } from '@/shared/api/admin-repository'

export function useGetProductsAggregatorsQuery() {
  return useQuery({
    queryKey: ['aggregators'],
    queryFn: () => adminRepository.productsAggregators(),
    placeholderData: keepPreviousData,
  })
}
