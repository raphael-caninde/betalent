import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/classnames'

const colors = {
  green: 'bg-[#E1FFC4] text-[#679300]',
  red: 'bg-[#FFBBCB] text-[#A30049]',
  yellow: 'bg-[#FFF9BF] text-[#FD7700]',
}

export const statusColorsProduct = {
  approved: colors.green,
  canceled: colors.red,
  cancelled: colors.red,
  failed: colors.red,
  paid: colors.green,
  pending: colors.yellow,
  refunded: colors.red,
  refused: colors.red,
}

export interface StatusBadgeProductProps {
  status: keyof typeof statusColorsProduct
  onMouseEnter?: React.MouseEventHandler<HTMLSpanElement>
  onMouseLeave?: React.MouseEventHandler<HTMLSpanElement>
  className?: string
}

const StatusBadgeProduct: React.FC<StatusBadgeProductProps> = ({
  status,
  onMouseEnter,
  onMouseLeave,
  className,
}) => {
  const statusColor = statusColorsProduct[status] || 'bg-[#000000]'
  const { t: translations } = useTranslation()
  const t = translations('StatusBadgeProduct', { returnObjects: true })

  return (
    <span
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={cn(
        'flex h-[24px] w-fit items-center justify-center rounded-full px-3 py-1 text-center font-inter font-medium text-[10px] capitalize leading-[150%]',
        className,
        statusColor,
      )}
    >
      {t[status]}
    </span>
  )
}

export default StatusBadgeProduct
