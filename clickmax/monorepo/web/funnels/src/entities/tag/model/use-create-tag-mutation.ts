import { useMutation } from '@tanstack/react-query'
import { crmRepository } from '@/shared/api/crm-repository'
import { queryClient } from '@/shared/api/query-client'

export function useCreateTagMutation() {
  return useMutation({
    mutationKey: ['create-tag'],
    mutationFn: crmRepository.createTag,
    onSuccess() {
      void queryClient.invalidateQueries({
        queryKey: ['list-tags'],
      })
    },
  })
}
