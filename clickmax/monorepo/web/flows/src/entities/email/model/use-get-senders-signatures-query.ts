import type { ListSenderSignatures2xx } from '@clickmax/hermes-sdk'
import { useQuery } from '@tanstack/react-query'
import { hermesRepository } from '@/shared/api/hermes-repository'
import type { ExtendQueryOptions } from '@/shared/lib/query-client'
import { baseQueryOptions } from '@/shared/lib/query-client'

export function useGetSenderSignaturesQuery(options?: ExtendQueryOptions<ListSenderSignatures2xx>) {
  return useQuery({
    queryKey: ['get-sender-signatures'],
    ...baseQueryOptions,
    ...options,
    queryFn: () => hermesRepository.listSenderSignatures({ page: 1, perPage: 2000 }),
  })
}
