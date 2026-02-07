import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { adminRepository } from '@/shared/api/admin-repository'

export function useListProjectDetailsQuery({ id }: { id: string }) {
  return useQuery({
    queryKey: ['list-project', id],

    queryFn: () => adminRepository.getProjectDetails(id),
    placeholderData: keepPreviousData,
  })
}
