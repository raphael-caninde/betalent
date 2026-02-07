import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/classnames'

const colors = {
  green: 'bg-[#B6FF6E]',
  gray: 'bg-[#fcfcfdb3]',
  red: 'bg-[#FFBBCB]',
}

export const statusColors = {
  pending: colors.gray,
  approved: colors.green,
  cancelled: colors.red,
}

export interface StatusBadgePurchasesProps {
  status: keyof typeof statusColors
  onMouseEnter?: React.MouseEventHandler<HTMLSpanElement>
  onMouseLeave?: React.MouseEventHandler<HTMLSpanElement>
  className?: string
}

const StatusBadgePurchases: React.FC<StatusBadgePurchasesProps> = ({
  status,
  onMouseEnter,
  onMouseLeave,
  className,
}) => {
  const { t: translations } = useTranslation()
  const t = translations('StatusBadgePurchases', { returnObjects: true })

  const statusColor = statusColors[status] || statusColors.pending

  return (
    <span
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={cn(
        'block w-full max-w-[80px] rounded-[122px] px-2 py-1 text-center font-inter font-medium text-[#1F2123] text-[10px] capitalize leading-[150%]',
        className,
        statusColor,
      )}
    >
      {t[status]}
    </span>
  )
}

export default StatusBadgePurchases
