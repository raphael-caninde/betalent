import { keepPreviousData, useQuery } from '@tanstack/react-query'
import type { DomainListPayload } from '@/repository/domain-repository'
import { domainRepository } from '@/repository/domain-repository'
import { baseQueryOptions } from '@/shared/api/query-client'

export function useDomainListQuery({
  page,
  perPage,
  column,
  order,
  projectId,
  origin,
  status,
}: DomainListPayload) {
  return useQuery({
    queryKey: ['list-domains', page, perPage, column, order, projectId, origin, status],
    queryFn: () =>
      domainRepository.listAll({
        page,
        perPage,
        column,
        order,
        projectId,
        origin,
        status,
      }),
    ...baseQueryOptions,
    placeholderData: keepPreviousData,
  })
}

export function useDomainFiltersQuery() {
  return useQuery({
    queryKey: ['filters-domains'],
    queryFn: () => domainRepository.filters(),
    ...baseQueryOptions,
  })
}

export function useShowDomainQuery({ domainId }: { domainId: string }) {
  return useQuery({
    queryKey: ['show-domain', domainId],
    queryFn: () => domainRepository.show({ domainId }),
    ...baseQueryOptions,
  })
}
