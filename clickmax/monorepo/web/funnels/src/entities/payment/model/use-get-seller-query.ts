import { useQuery } from '@tanstack/react-query'
import { paymentRepository } from '@/shared/api/payments-repository'
import { baseQueryOptions } from '@/shared/api/query-client'

export function useGetSellerQuery() {
  return useQuery({
    queryKey: ['get-seller'],
    queryFn: () => paymentRepository.getSeller(),
    ...baseQueryOptions,
  })
}
