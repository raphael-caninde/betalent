import { useMutation } from '@tanstack/react-query'
import { queryClient } from '@/shared/api/query-client'
import { pageRepository } from '../api/page-repository.js'

export function useReplacePageMutation() {
  return useMutation({
    mutationFn: pageRepository.replace,
    onSuccess(_, { pageId }) {
      void queryClient.invalidateQueries({
        queryKey: ['page', pageId],
      })
      void queryClient.invalidateQueries({
        queryKey: ['get-funnel-builder'],
      })
    },
  })
}
