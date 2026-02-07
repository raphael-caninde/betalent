import type { SafeTelegramBotSchema } from '@clickmax/hermes-sdk'
import { Skeleton } from '@clickmax/ui'
import type { ComponentPropsWithoutRef } from 'react'
import { getTelegramBotById } from '@/entities/telegram-bot/model/telegram-bot-helpers'
import { useGetTelegramBotsQuery } from '@/entities/telegram-bot/model/use-get-telegram-bots-query'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'

interface SelectTelegramProps
  extends Omit<ComponentPropsWithoutRef<typeof Select>, 'onValueChange'> {
  disableNew?: boolean
  onValueChange(value: 'new' | SafeTelegramBotSchema): void
}

export function SelectTelegram({ disableNew, onValueChange, ...props }: SelectTelegramProps) {
  const { data, isLoading } = useGetTelegramBotsQuery()

  const { t } = useLocalTranslation('entities.telegram')

  if (isLoading)
    return (
      <div>
        <Skeleton className="mb-4 h-4 w-1/2" />
        <Skeleton className="h-12 w-full rounded-[50px]" />
      </div>
    )

  function handleSelectTelegram(value: string) {
    if (value === 'new') return onValueChange('new')

    const bot = getTelegramBotById(value, data)

    if (bot) onValueChange(bot)
  }

  return (
    <Select {...props} onValueChange={handleSelectTelegram}>
      <SelectTrigger className="w-full rounded-xl">
        <SelectValue placeholder={t('placeholder')} />
      </SelectTrigger>
      <SelectContent className="max-h-[40vh]">
        {data?.map((instance) => (
          <SelectItem key={instance.id} value={instance.id} className="rounded-xl">
            {instance.username}
          </SelectItem>
        ))}
        {!disableNew ? <SelectItem value="new">{t('createNew')}</SelectItem> : null}
      </SelectContent>
    </Select>
  )
}
