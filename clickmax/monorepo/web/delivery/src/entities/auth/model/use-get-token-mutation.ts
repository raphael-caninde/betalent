import { useMutation } from '@tanstack/react-query'
import { temisRepository } from '@/shared/api/temis-repository'
import { queryClient } from '@/shared/lib/query-client'

export function useGetTokenMutation() {
  return useMutation({
    mutationFn: temisRepository.sendDeliveryToken,
    onSuccess(_, { email }) {
      void queryClient.invalidateQueries({
        queryKey: ['auth', email],
      })
      void queryClient.invalidateQueries({
        queryKey: ['get-token'],
      })
    },
  })
}
