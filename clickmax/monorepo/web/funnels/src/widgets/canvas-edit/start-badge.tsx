import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/classnames'

interface StartBadgeProps {
  className?: string
}

export function StartBadge({ className }: StartBadgeProps) {
  const { t } = useTranslation()
  return (
    <span
      className={cn(
        className,
        'pointer-events-none block select-none rounded-full bg-gradient-to-t bg-neutral-dark from-[#ffffff14] to-[#ffffff00] px-4 py-1 font-inter font-medium text-soft text-xs leading-[18px]',
      )}
    >
      {t('common.funnelStart')}
    </span>
  )
}
