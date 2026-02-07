import type { TriggerChannelTelegram, TriggerStep } from '@clickmax/flows-sdk'
import { useGetTelegramStartChatLinkQuery } from '@/entities/telegram-bot/model/use-get-telegram-start-chat-link-query'
import { TelegramLink } from './telegram-link'

interface TelegramChannelProps {
  step: OptionalStep<TriggerStep>
}

export function TelegramChannel({ step }: TelegramChannelProps) {
  const stepTelegram = step as DeepPartial<TriggerChannelTelegram>
  const { data: chatLink } = useGetTelegramStartChatLinkQuery(
    stepTelegram.triggerEventMatch?.telegramBotId || '',
  )

  return <TelegramLink url={chatLink} />
}
