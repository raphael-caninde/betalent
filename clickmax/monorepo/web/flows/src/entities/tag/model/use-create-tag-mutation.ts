import { useMutation, useQueryClient } from '@tanstack/react-query'
import { crmRepository } from '@/shared/api/crm-repository'

export function useCreateTagMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: crmRepository.createTag,
    mutationKey: ['create-tag'],
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['get-tag-list'] })
    },
  })
}
