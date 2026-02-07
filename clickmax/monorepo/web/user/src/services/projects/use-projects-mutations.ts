import { useMutation, useQueryClient } from '@tanstack/react-query'
import StorageKeys from '@/constants/storage-keys'
import { projectsRepository } from '@/repository/projects-repository'
import { temisRepository } from '@/repository/temis-repository'
import { baseQueryOptions, queryClient } from '@/shared/api/query-client'

export function useCreateProjectMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['create-project'],
    mutationFn: temisRepository.createProject,
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['get-projects'] })
    },
  })
}

export function useChangeDefaultProjectMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['change-project-default'],
    mutationFn: temisRepository.setDefaultProject,
    onSuccess: (_, projectSlug) => {
      void queryClient.invalidateQueries({ queryKey: ['get-profile'] })
      localStorage.setItem(StorageKeys.CLICKMAX_DEFAULT_PROJECT_SLUG, projectSlug)
    },
    ...baseQueryOptions,
  })
}

export function useEditProjectMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['edit-project'],
    mutationFn: projectsRepository.edit,
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['get-projects'] })
      void queryClient.invalidateQueries({ queryKey: ['show-project'] })
    },
  })
}

export function useDeleteProjectQuery() {
  return useMutation({
    mutationFn: (projectSlug: string) => projectsRepository.delete(projectSlug),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['get-projects'] })
    },
  })
}

export function useSignedIconUrlMutation() {
  return useMutation({
    mutationKey: ['signed-icon-url'],
    mutationFn: ({ projectSlug, mimetype }: { projectSlug: string; mimetype: string }) =>
      projectsRepository.signedIconUrl(projectSlug, mimetype),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['get-projects'] })
      void queryClient.invalidateQueries({ queryKey: ['show-project'] })
    },
  })
}

export function useDeleteProjectMutation() {
  return useMutation({
    mutationKey: ['delete-project'],
    mutationFn: (projectSlug: string) => projectsRepository.delete(projectSlug),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['get-projects'] })
    },
  })
}
