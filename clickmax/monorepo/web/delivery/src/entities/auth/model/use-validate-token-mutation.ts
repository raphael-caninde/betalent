import { useMutation } from '@tanstack/react-query'
import { temisRepository } from '@/shared/api/temis-repository'
import { queryClient } from '@/shared/lib/query-client'

export function useValidateTokenMutation() {
  return useMutation({
    mutationFn: temisRepository.validateDeliveryToken,
    onSuccess(_, { email, token }) {
      void queryClient.invalidateQueries({
        queryKey: ['auth', email, token],
      })
      void queryClient.invalidateQueries({
        queryKey: ['validate-token'],
      })
    },
  })
}
