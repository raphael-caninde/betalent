import { useQuery } from '@tanstack/react-query'
import { projectRepository } from '@/entities/project/api/project-repository'
import type { GetProjectsResult } from '@/entities/project/model/project-helpers'
import type { ExtendQueryOptions } from '@/shared/lib/query-client'
import { baseQueryOptions } from '@/shared/lib/query-client'

export const getListProjectsQueryOptions = () => ({
  queryKey: ['list-projects'],
  queryFn: () => projectRepository.listAll(),
})

export function useListProjectsQuery(options?: ExtendQueryOptions<GetProjectsResult>) {
  return useQuery({
    ...getListProjectsQueryOptions(),
    ...baseQueryOptions,
    ...options,
  })
}
