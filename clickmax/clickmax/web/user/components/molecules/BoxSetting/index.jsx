import { Typography } from '@/components/atoms'
import { cn } from '@/utils/classnames'

export default function BoxSetting ({
  title,
  description,
  className,
  children
}) {
  return (
    <div className={cn('pt-16 flex items-start gap-6', className)}>
      <div className="w-full max-w-[258px]">
        <div className="flex w-full items-center gap-1 mb-2">
          <Typography.Body className="text-[#374151] !font-bold text-lg">
            {title}
          </Typography.Body>
          {/* {tooltipId && <ElevioTooltip side="right bottom" articleId={tooltipId} />} */}
        </div>
        <Typography.Body size="sm" className="text-subtitle">
          {description}
        </Typography.Body>
      </div>
      <div className="w-full flex flex-wrap gap-6 max-w-[822px]">
        {children}
      </div>
    </div>
  )
}
