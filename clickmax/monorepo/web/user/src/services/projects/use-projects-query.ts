import { useQuery } from '@tanstack/react-query'
import { projectsRepository } from '@/repository/projects-repository'
import { baseQueryOptions } from '@/shared/api/query-client'

export function useProjectsQuery() {
  return useQuery({
    queryKey: ['get-projects'],
    queryFn: projectsRepository.getAll,
    ...baseQueryOptions,
  })
}

export function useProjectFunnelsQuery(projectSlug: string) {
  return useQuery({
    queryKey: ['project-funnels'],
    queryFn: () => projectsRepository.getProjectFunnels(projectSlug),
    ...baseQueryOptions,
  })
}
