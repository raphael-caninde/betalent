import { useMutation, useQueryClient } from '@tanstack/react-query'
import { projectRepository } from '@/entities/project/api/project-repository'
import { getListProjectsQueryOptions } from '@/entities/project/model/use-list-projects-query'

export function useCreateProjectMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (name: string) => projectRepository.create(name),
    onSuccess() {
      const { queryKey } = getListProjectsQueryOptions()
      void queryClient.invalidateQueries({ queryKey })
    },
  })
}
