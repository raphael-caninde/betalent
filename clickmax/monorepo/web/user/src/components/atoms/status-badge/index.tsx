import { cn } from '@/shared/lib/classnames'

const colors = {
  green: 'bg-[#B6FF6E]',
  gray: 'bg-[#363940]',
  red: 'bg-[#FFBBCB]',
  yellow: 'bg-[#D7A420]',
  blue: 'bg-[#1D0092]',
  white: 'bg-[#FFFFFFB8]',
  transparent: 'bg-[#0000000a]',
}

export const statusColors = {
  archived: colors.transparent,
  approved: colors.green,
  blocked: colors.gray,
  canceled: colors.red,
  chargedBack: colors.gray,
  completed: colors.green,
  dispute: colors.yellow,
  editing: colors.gray,
  incomplete: colors.red,
  failed: colors.red,
  paid: colors.green,
  pending: colors.white,
  pending_registration: colors.yellow,
  refunded: colors.red,
  refused: colors.red,
  sent: colors.green,
  active: colors.green,
  inactive: colors.gray,
  checkoutPageAccess: colors.blue,
  checkoutTransactionError: colors.red,
  checkoutTransactionPaid: colors.green,
  tagRemoved: colors.yellow,
  tagApplied: colors.blue,
  tag: colors.blue,
  checkout: colors.green,
  true: colors.green,
}

export interface StatusBadgeProps {
  status: keyof typeof statusColors
  children: React.ReactNode
  onMouseEnter?: React.MouseEventHandler<HTMLSpanElement>
  onMouseLeave?: React.MouseEventHandler<HTMLSpanElement>
  className?: string
}

const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  children,
  onMouseEnter,
  onMouseLeave,
  className,
}) => {
  const statusColor = statusColors[status] || 'bg-[#FFFFFF]'

  return (
    <span
      role="tooltip"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={cn(
        'block max-w-max rounded-full px-6 py-1 font-semibold text-[#000000] text-sm capitalize',
        className,
        statusColor,
      )}
    >
      {children}
    </span>
  )
}

export default StatusBadge
