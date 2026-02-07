import { cn } from '../lib/classnames.js'

interface FormSectionProps extends WindComponent {
  title?: string
  subtitle?: string
}

export function FormSection({ title, subtitle, children, className }: FormSectionProps) {
  return (
    <div className={cn('flex w-full flex-col gap-6', className)}>
      <div className="w-full flex-col gap-1">
        {title && <p className="font-bold font-inter text-neutral-ultra-dark text-xl">{title}</p>}
        {subtitle && <p className="font-medium text-gray-500 text-sm">{subtitle}</p>}
      </div>
      <div className="flex w-full flex-col gap-6">{children}</div>
    </div>
  )
}
