import type { GetLists2xx } from '@clickmax/crm-sdk'
import { useQuery } from '@tanstack/react-query'
import { crmRepository } from '@/shared/api/crm-repository'
import type { ExtendQueryOptions } from '@/shared/lib/query-client'
import { baseQueryOptions } from '@/shared/lib/query-client'

export function useGetContactListQuery(options?: ExtendQueryOptions<GetLists2xx>) {
  return useQuery({
    queryKey: ['get-contact-list'],
    queryFn: () =>
      crmRepository.getLists({
        page: 1,
        perPage: 2000,
      }),
    ...baseQueryOptions,
    ...options,
  })
}
