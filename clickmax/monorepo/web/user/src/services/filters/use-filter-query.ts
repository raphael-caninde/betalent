import { useQuery } from '@tanstack/react-query'
import { filterRepository } from '@/repository/filter-repository'
import { baseQueryOptions } from '@/shared/api/query-client'
import type { GetPacksRequest } from './filters-contract'

export function useFilterPagesQuery({ projectSlug }: { projectSlug: string }) {
  return useQuery({
    queryKey: ['filter-pages', projectSlug],
    queryFn: () => filterRepository.pages({ projectSlug }),
    ...baseQueryOptions,
  })
}

export function useFilterDomainsQuery({ projectSlug }: { projectSlug: string }) {
  return useQuery({
    queryKey: ['filter-domains', projectSlug],
    queryFn: () => filterRepository.domains({ projectSlug }),
    ...baseQueryOptions,
  })
}

export function useGetPacksQuery({ projectSlug }: GetPacksRequest) {
  return useQuery({
    queryKey: ['get-packs', projectSlug],
    queryFn: () => filterRepository.packs({ projectSlug }),
    ...baseQueryOptions,
  })
}
