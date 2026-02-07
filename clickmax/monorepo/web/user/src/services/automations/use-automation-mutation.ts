import { useMutation } from '@tanstack/react-query'
import { flowsRepository } from '@/repository/flows-repository'
import { baseQueryOptions } from '@/shared/api/query-client'

export function useDeleteAutomationMutation() {
  return useMutation({
    mutationKey: ['delete-automation'],
    mutationFn: flowsRepository.deleteFlow,
    ...baseQueryOptions,
  })
}
