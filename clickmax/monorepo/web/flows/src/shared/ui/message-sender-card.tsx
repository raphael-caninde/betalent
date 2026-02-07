import type { HTMLAttributes } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/classnames'
import { Telegram, Whatsapp } from '@/shared/ui/icons'

interface MessageSenderCardProps extends HTMLAttributes<HTMLDivElement> {
  type: 'whatsapp' | 'telegram'
  onEdit(): void
}

export function MessageSenderCard({
  type,
  onEdit,
  className,
  children,
  ...props
}: MessageSenderCardProps) {
  const { t } = useTranslation()
  return (
    <div
      {...props}
      className={cn(
        'mt-8 flex items-center justify-between rounded-lg border border-gray-100 px-5 py-5',
        className,
      )}
    >
      <div className="flex items-center gap-4 font-medium text-[13px] text-black-base tracking-tighter">
        {type === 'telegram' ? <Telegram /> : <Whatsapp />}
        <div className="flex flex-col gap-1">
          <p>{type === 'telegram' ? 'Telegram' : 'Whatsapp'}</p>
          <p>{children}</p>
        </div>
      </div>
      <button type="button" className="font-semibold text-[13px] text-primary-800" onClick={onEdit}>
        {t('common.actions.edit')}
      </button>
    </div>
  )
}
