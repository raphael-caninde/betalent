import type { ListOwnersParams } from '@clickmax/admin-sdk'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { adminRepository } from '@/shared/api/admin-repository'

export function useListOwnersQuery({
  page = 1,
  perPage = 10,
  order,
  column,
  searchTerm,
}: ListOwnersParams) {
  return useQuery({
    queryKey: ['list-owners', page, perPage, order, column, searchTerm],
    queryFn: () =>
      adminRepository.listOwners({
        page,
        perPage,
        order,
        column,
        searchTerm,
      }),
    placeholderData: keepPreviousData,
  })
}
