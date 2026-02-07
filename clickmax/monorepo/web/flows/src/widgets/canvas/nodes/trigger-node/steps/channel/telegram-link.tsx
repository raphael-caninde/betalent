import { useTranslation } from 'react-i18next'
import { Telegram } from '@/shared/ui/icons'

interface TelegramLinkProps {
  url?: string
}

export function TelegramLink({ url }: TelegramLinkProps) {
  const { t } = useTranslation()
  const translation = t('nodes.trigger.channel.telegram')
  return (
    <div className="flex min-h-11 items-center gap-2 rounded-lg border border-gray-200 px-2">
      <Telegram className="size-4" />
      <div className="flex flex-col py-2">
        <span className="font-semibold text-[10px] text-gray-500">
          {translation.linkTelegramTrigger}
        </span>
        {url ? (
          <a
            href={url}
            target="_blank"
            className="w-max font-bold text-[10px] text-black-base"
            rel="noreferrer"
          >
            {translation.linkTelegram}
          </a>
        ) : (
          <span className="w-max font-bold text-[10px] text-black-base">
            {translation.linkTelegram}
          </span>
        )}
      </div>
    </div>
  )
}
