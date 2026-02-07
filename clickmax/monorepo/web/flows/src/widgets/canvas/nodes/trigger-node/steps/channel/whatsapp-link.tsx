import { useTranslation } from 'react-i18next'
import { Whatsapp } from '@/shared/ui/icons'

interface WhatsappLinkProps {
  url: string
}

export function WhatsappLink({ url }: WhatsappLinkProps) {
  const { t } = useTranslation(undefined, {
    keyPrefix: 'nodes.trigger.channel.whatsapp',
  })
  return (
    <div className="flex min-h-11 items-center gap-2 rounded-lg border border-gray-200 px-2">
      <Whatsapp className="size-4" />
      <div className="flex flex-col py-2">
        <span className="font-semibold text-[10px] text-gray-500">
          {t('messageWhatsappTrigger')}
        </span>
        <a
          href={url}
          target="_blank"
          className="w-max font-bold text-[10px] text-black-base"
          rel="noreferrer"
        >
          {t('linkWhatsapp')}
        </a>
      </div>
    </div>
  )
}
