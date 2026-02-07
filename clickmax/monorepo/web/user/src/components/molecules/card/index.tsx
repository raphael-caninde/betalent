import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/classnames'

interface CardProps {
  title: string
  value?: number | string | JSX.Element
  description?: string
  icon?: JSX.Element
  variant?: 'compact' | 'expanded' | 'simple-compact'
  className?: classNames.Argument
  disabled?: boolean
  children?: React.ReactNode
}

export default function Card({
  title,
  value,
  description,
  icon,
  variant = 'expanded',
  className,
  disabled = false,
  children,
}: CardProps) {
  const { t: translations } = useTranslation()
  const t = translations('Components', { returnObjects: true })

  if (variant === 'compact') {
    return (
      <div
        className={cn(
          'flex h-[290px] max-w-[290px] flex-col justify-between rounded-2xl bg-white p-6',
          className,
          { 'cursor-not-allowed opacity-50': disabled },
        )}
      >
        <div className="flex flex-col gap-4 md:gap-5">
          <div className="flex items-center gap-2">
            {icon}
            <span className="truncate font-plus-jakarta-sans font-semibold text-[#262626] text-base leading-snug md:text-lg">
              {title}
            </span>
          </div>
          {description && (
            <p className="font-inter font-normal text-[#a1a1aa] text-xs leading-none">
              {description}
            </p>
          )}
          {value && (
            <p className="font-bold text-[#1F2123] text-base leading-none">
              {typeof value === 'number' || typeof value === 'string' ? value : value}
            </p>
          )}
        </div>
        <div>{children}</div>
      </div>
    )
  }

  if (variant === 'simple-compact') {
    return (
      <div
        className={cn(
          'flex h-[290px] max-w-[290px] flex-col justify-end gap-6 rounded-2xl bg-white p-6',
          className,
          { 'cursor-not-allowed opacity-50': disabled },
        )}
      >
        {icon}
        <span className="truncate font-plus-jakarta-sans font-semibold text-[#262626] text-base leading-snug md:text-lg">
          {title}
        </span>
        <div>{children}</div>
      </div>
    )
  }

  return (
    <div className={cn('cm-box flex items-center justify-between shadow-box-shadow', className)}>
      <div className="flex flex-col gap-2">
        <p className={cn('font-bold text-[#1F2123] text-base leading-none')}>
          {typeof value === 'number' ? value : value || t.Shortly}
        </p>
        <p className="font-normal text-[#989EA4] text-sm leading-none">{title}</p>
      </div>
      <div className="flex items-center justify-center rounded-full bg-[radial-gradient(51.57%_93.95%_at_69.21%_110.71%,rgba(254,255,228,0.20)_0%,rgba(212,255,0,0.00)_100%),linear-gradient(123deg,#FCFCFD_7.3%,#D9D9E0_83.58%)] p-1 opacity-55 bg-blend-normal">
        <div className="rounded-full border border-[rgba(255,255,255,0.10)] bg-[#FCFCFD] p-1 shadow-[inset_0px_1.5px_0px_0px_#FFF,0px_6px_12px_0px_rgba(28,32,36,0.08),0px_1px_4px_0px_rgba(28,32,36,0.15)]">
          {icon}
        </div>
      </div>
    </div>
  )
}
