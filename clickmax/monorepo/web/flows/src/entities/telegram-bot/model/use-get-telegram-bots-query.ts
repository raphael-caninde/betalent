import { hermesRepository } from '@/shared/api/hermes-repository'

import { UseQueryFactory } from '@/shared/lib/query-client'

const [getTelegramBotsQueryOptions, useGetTelegramBotsQuery] = UseQueryFactory({
  queryKey: ['get-telegram-bots'],
  queryFn: hermesRepository.getTelegramBots,
})

export { getTelegramBotsQueryOptions, useGetTelegramBotsQuery }
