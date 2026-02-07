import { useMutation } from '@tanstack/react-query'
import { queryClient } from '@/shared/api/query-client'
import { pageRepository } from '../api/page-repository.js'

export function useCreatePageMutation() {
  return useMutation({
    mutationKey: ['create-page'],
    mutationFn: pageRepository.create,
    onSuccess() {
      void queryClient.invalidateQueries({
        queryKey: ['list-templates'],
      })
    },
  })
}
