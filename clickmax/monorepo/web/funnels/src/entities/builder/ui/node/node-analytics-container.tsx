import { cn } from '@/shared/lib/classnames'

interface NodeAnalyticsContainerProps {
  visible: boolean
  children: React.ReactNode
}

export function NodeAnalyticsContainer({ children, visible }: NodeAnalyticsContainerProps) {
  return (
    <div
      className={cn('grid grid-rows-[0fr]', {
        'grid-rows-[1fr] rounded-b-[25px]': visible,
      })}
      style={{
        transition: 'grid-template-rows 500ms',
        background:
          'linear-gradient(0deg, rgba(0, 0, 0, 0.02) 0%,rgba(0, 0, 0, 0.02) 100%),#FAFAFA',
      }}
      aria-hidden={!visible}
    >
      <div className="overflow-hidden">
        <div className="flex items-center gap-4 p-5">{children}</div>
      </div>
    </div>
  )
}
