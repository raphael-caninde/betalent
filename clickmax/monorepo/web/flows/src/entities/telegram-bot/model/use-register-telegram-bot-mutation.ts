import { useMutation } from '@tanstack/react-query'
import { hermesRepository } from '@/shared/api/hermes-repository'
import { queryClient } from '@/shared/lib/query-client'

export function useRegisterTelegramBotMutation() {
  return useMutation({
    mutationFn: hermesRepository.registerTelegramBot,
    async onSuccess() {
      await queryClient.refetchQueries({ queryKey: ['get-telegram-bots'] })
    },
  })
}
