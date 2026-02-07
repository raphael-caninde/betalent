import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { cloakersRepository } from '@/repository/cloakers-repository'
import { baseQueryOptions } from '@/shared/api/query-client'
import type { CloakersListRequest, CloakersTrafficsRequest } from './cloakers-contracts'

export function useCloackerFiltersListQuery({ projectSlug }: { projectSlug: string }) {
  return useQuery({
    queryKey: ['cloackers-filters-list', projectSlug],
    queryFn: () => cloakersRepository.getCloakerFiltersList({ projectSlug }),
    ...baseQueryOptions,
  })
}

export function useCloakerQuery({
  projectSlug,
  page,
  perPage,
  column,
  status,
  order,
}: CloakersListRequest) {
  return useQuery({
    queryKey: ['get-cloakers', page, perPage, projectSlug, column, status, order],
    queryFn: () =>
      cloakersRepository.listAll({
        projectSlug,
        page,
        perPage,
        column,
        status,
        order,
      }),
    ...baseQueryOptions,
    placeholderData: keepPreviousData,
  })
}

export function useTrafficsCloakerQuery({
  page,
  perPage,
  projectSlug,
  cloakerRoute,
}: CloakersTrafficsRequest) {
  return useQuery({
    queryKey: ['traffics-cloakers', page, perPage, projectSlug, cloakerRoute],
    queryFn: () => cloakersRepository.traffics({ projectSlug, cloakerRoute, page, perPage }),
    ...baseQueryOptions,
  })
}

export function useShowCloakerQuery({
  projectSlug,
  cloakerRoute,
}: {
  projectSlug: string
  cloakerRoute: string
}) {
  return useQuery({
    queryKey: ['show-cloakers', projectSlug, cloakerRoute],
    queryFn: () => cloakersRepository.show({ projectSlug, cloakerRoute }),
    ...baseQueryOptions,
  })
}
