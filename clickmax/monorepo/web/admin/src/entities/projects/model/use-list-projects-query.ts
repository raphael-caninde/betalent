import type { ListProjects2xx, ListProjectsParams } from '@clickmax/admin-sdk'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { adminRepository } from '@/shared/api/admin-repository'

export function useListProjectsQuery({
  page = 1,
  perPage = 10,
  searchTerm,
  approved,
  pending,
  refused,
  blocked,
  column,
  order,
}: ListProjectsParams) {
  return useQuery<ListProjects2xx>({
    queryKey: [
      'list-projects',
      page,
      perPage,
      searchTerm,
      approved,
      pending,
      refused,
      blocked,
      column,
      order,
    ],
    queryFn: () =>
      adminRepository.listProjects({
        page,
        perPage,
        searchTerm,
        approved,
        pending,
        refused,
        blocked,
        column,
        order,
      }),
    placeholderData: keepPreviousData,
  })
}
