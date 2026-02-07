import { useQuery } from '@tanstack/react-query'
import { projectRepository } from '@/entities/project/api/project-repository'

export const getVerifyProjectNameQueryOptions = (name: string) => ({
  queryKey: ['verify-project-name', name],
  queryFn: () => projectRepository.verify(name),
  enabled: !!name,
  retry: 0,
})

export function useVerifyProjectNameQuery(name: string) {
  return useQuery(getVerifyProjectNameQueryOptions(name))
}
