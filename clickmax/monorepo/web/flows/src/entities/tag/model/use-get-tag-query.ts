import type { ListTags2xxItem } from '@clickmax/crm-sdk'
import { useQuery } from '@tanstack/react-query'
import { crmRepository } from '@/shared/api/crm-repository'
import type { ExtendQueryOptions } from '@/shared/lib/query-client'
import { baseQueryOptions } from '@/shared/lib/query-client'

export function useGetTagListQuery(options?: ExtendQueryOptions<ListTags2xxItem[]>) {
  return useQuery({
    queryKey: ['get-tag-list'],
    queryFn: crmRepository.listTags,
    ...baseQueryOptions,
    ...options,
  })
}
