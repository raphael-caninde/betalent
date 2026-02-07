import { useQuery } from '@tanstack/react-query'
import { hermesRepository } from '@/shared/api/hermes-repository'
import { baseQueryOptions } from '@/shared/lib/query-client'

export function useGetTelegramStartChatLinkQuery(botId: string) {
  return useQuery({
    queryKey: ['get-telegram-start-chat-link', botId],
    queryFn: () => hermesRepository.getTelegramStartChatLink(botId),
    ...baseQueryOptions,
    enabled: !!botId,
  })
}
