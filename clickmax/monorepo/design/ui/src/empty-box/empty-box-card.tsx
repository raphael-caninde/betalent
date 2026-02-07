import type { JSX, ReactNode } from 'react'
import { Badge } from '../badge'
import { cn } from '../cn'
import { Icons } from '../icons'

export interface EmptyBoxCardProps {
  title: ReactNode
  descriptions: string[]
  className?: string
  badgeText?: ReactNode
}

export function EmptyBoxCard({
  title,
  descriptions,
  badgeText,
  className,
}: EmptyBoxCardProps): JSX.Element {
  return (
    <div className={cn('cm-empty-box-card', className)} data-cm-component="empty-card">
      {badgeText && (
        <Badge colorScheme={'green'} className="cm-empty-box-card-badge">
          {badgeText}
        </Badge>
      )}
      <h3 className="cm-empty-box-card-title">{title}</h3>
      <ul className="flex flex-col gap-2">
        {descriptions.map((description) => (
          <li key={description} className="cm-empty-box-card-description">
            <Icons.CheckCircleOutline width={16} height={16} className="stroke-[#78BB00]" />
            {description}
          </li>
        ))}
      </ul>
    </div>
  )
}
