import { useMutation, useQueryClient } from '@tanstack/react-query'
import { cloakersRepository } from '@/repository/cloakers-repository'
import { baseQueryOptions } from '@/shared/api/query-client'
import type { CloakerPayload, EditCloaker } from './cloakers-contracts'

export function useEditCloakerMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['mutate-edit-cloakers'],
    mutationFn: ({
      projectSlug,
      cloakerRoute,
      payload,
    }: {
      projectSlug: string
      cloakerRoute: string
      payload: EditCloaker
    }) => cloakersRepository.edit({ projectSlug, cloakerRoute, payload }),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['get-cloakers'] })
    },
  })
}

export function useDeleteCloakerMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['mutate-delete-cloakers'],
    mutationFn: ({ projectSlug, cloakerRoute }: { projectSlug: string; cloakerRoute: string }) =>
      cloakersRepository.delete({ projectSlug, cloakerRoute }),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['get-cloakers'] })
    },
  })
}

export function useCreateCloakerMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['mutate-create-cloakers'],
    mutationFn: (payload: CloakerPayload) => cloakersRepository.create(payload),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['get-cloakers'] })
    },
  })
}
