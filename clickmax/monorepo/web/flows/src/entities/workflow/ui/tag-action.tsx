import { cn } from '@/shared/lib/classnames'

interface TagActionProps {
  children: React.ReactNode
  className?: string
  style?: React.CSSProperties
}

const TagActionBox = ({ children, className, ...props }: TagActionProps) => {
  return (
    <div className={cn('w-full space-y-1 px-2.5 pb-3 text-left', className)} {...props}>
      {children}
    </div>
  )
}

const TagActionTitle = ({ children, className, ...props }: TagActionProps) => {
  return (
    <h1
      className={cn('max-w-[180px] text-wrap font-semibold text-[10px] text-gray-500', className)}
      {...props}
    >
      {children}
    </h1>
  )
}

const TagActionDetail = ({ children, className, ...props }: TagActionProps) => {
  return (
    <div className={cn('flex w-full max-w-[180px] flex-wrap gap-1', className)} {...props}>
      {children}
    </div>
  )
}

export { TagActionBox, TagActionTitle, TagActionDetail }
