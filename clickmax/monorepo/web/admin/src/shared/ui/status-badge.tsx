import { cn } from '../lib/classnames'

interface StatusBadgeProps {
  status: string
  variant?: 'default' | 'project'
}

const colors = {
  default: {
    orange: {
      bg: 'bg-[#FFEDD5]',
      text: 'text-[#C2410C]',
    },
    red: {
      bg: 'bg-[#FEE2E2]',
      text: 'text-[#B91C1C]',
    },
    green: {
      bg: 'bg-[#DCFCE7]',
      text: 'text-[#166534]',
    },
    gray: {
      bg: 'bg-[#F3F4F6]',
      text: 'text-[#4B5563]',
    },
    yellow: {
      bg: 'bg-[#fffcda]',
      text: 'text-[#b8b800]',
    },
  },
  project: {
    gray: {
      bg: 'bg-[#E8EBF1]',
      text: 'text-[#61666D]',
    },
    green: {
      bg: 'bg-[#E7F7E1]',
      text: 'text-[#3A9020]',
      bgFeatured: 'bg-[#B3FF53]',
    },
    blue: {
      text: 'text-[#1D0092]',
    },
    red: {
      bg: 'bg-[#FEE2E2]',
      text: 'text-[#B91C1C]',
    },
  },
}

const statusInfo: Record<
  'default' | 'project',
  Record<string, { text: string; color: string; background: string; spanClass?: string }>
> = {
  default: {
    blocked: {
      text: 'Bloqueado',
      color: colors.default.gray.text,
      background: colors.default.gray.bg,
    },
    refused: {
      text: 'Recusado',
      color: colors.default.red.text,
      background: colors.default.red.bg,
    },
    approved: {
      text: 'Aprovado',
      color: colors.default.green.text,
      background: colors.default.green.bg,
    },
    pending: {
      text: 'Pendente',
      color: colors.default.orange.text,
      background: colors.default.orange.bg,
    },
    pendingModeration: {
      text: 'Moderação pendente',
      color: colors.default.yellow.text,
      background: colors.default.yellow.bg,
    },
  },
  project: {
    blocked: {
      text: 'Bloqueado',
      color: colors.default.gray.text,
      background: colors.default.gray.bg,
    },
    refused: {
      text: 'Recusado',
      color: colors.project.red.text,
      background: colors.project.red.bg,
    },
    approved: {
      text: 'Aprovado',
      color: colors.project.green.text,
      background: colors.project.green.bg,
    },
    pending: {
      text: 'Pendente aprovação',
      color: colors.project.gray.text,
      background: colors.project.gray.bg,
    },
    featured: {
      text: 'Em destaque',
      color: colors.project.green.bgFeatured,
      background: colors.project.blue.text,
    },
  },
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, variant }) => {
  const currentStatusInfo = statusInfo[variant ?? 'default'][status]
  const statusColor = currentStatusInfo?.color
  const statusText = currentStatusInfo?.text
  const statusBackground = currentStatusInfo?.background

  const baseClassName = cn('max-w-max font-semibold', statusColor, statusBackground)

  const variantClassName =
    variant === 'project'
      ? 'rounded-full px-2  text-[9px] uppercase'
      : 'rounded-full px-6 py-1 text-sm capitalize'

  return <span className={cn(baseClassName, variantClassName)}>{statusText}</span>
}

export default StatusBadge
