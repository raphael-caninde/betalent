import React from 'react'
import { cn } from '@/utils/classnames'

const colors = {
  green: 'bg-[#3A9020]',
  gray: 'bg-[#363940]',
  red: 'bg-[#A81914]',
  yellow: 'bg-[#D7A420]',
  blue: 'bg-[#1D0092]',
}

const statusColors = {
  approved: colors.green,
  blocked: colors.gray,
  canceled: colors.red,
  chargedBack: colors.gray,
  completed: colors.green,
  dispute: colors.yellow,
  editing: colors.gray,
  failed: colors.red,
  paid: colors.green,
  pending: colors.yellow,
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
  automatic: colors.blue,
  manual: colors.gray,
}

const StatusBadge = ({ status, children, onMouseEnter, onMouseLeave, className }) => {
  const statusColor = statusColors[status] || 'bg-[#000000]'

  return (
    <span onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave} className={cn('block max-w-max text-sm font-semibold text-white py-1 px-6 rounded-full capitalize', className, statusColor)}>
      {children}
    </span>
  )
}

export default StatusBadge
