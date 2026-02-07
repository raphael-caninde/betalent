import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/classnames'

const colors = {
  green: 'bg-[#D4FF00]',
  gray: 'bg-[#F0F0F3]',
  blue: 'bg-[#B4E7FF]',
}

export const statusColors = {
  in_trial: colors.blue,
  active: colors.green,
  canceled: colors.gray,
}

export interface StatusBadgeSubscriptionProps {
  status: keyof typeof statusColors
  onMouseEnter?: React.MouseEventHandler<HTMLSpanElement>
  onMouseLeave?: React.MouseEventHandler<HTMLSpanElement>
  className?: string
}

const StatusBadgeSubscription: React.FC<StatusBadgeSubscriptionProps> = ({
  status,
  onMouseEnter,
  onMouseLeave,
  className,
}) => {
  const { t: translations } = useTranslation()
  const t = translations('StatusBadgeSubscription', { returnObjects: true })

  const statusColor = statusColors[status] || statusColors.canceled

  return (
    <span
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={cn(
        'block w-full max-w-[100px] rounded-[122px] px-2 py-1 text-center font-inter font-medium text-[#1F2123] text-[10px] capitalize leading-[150%]',
        className,
        statusColor,
      )}
    >
      {t[status]}
    </span>
  )
}

export default StatusBadgeSubscription
