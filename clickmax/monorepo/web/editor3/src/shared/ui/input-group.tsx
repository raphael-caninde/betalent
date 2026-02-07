import { cn } from '../lib/classnames'

export function InputGroup({ children, className }: WindComponent) {
  return (
    <div className={cn(className, 'flex w-full flex-col gap-3 [&_.cm-error-field]:mt-0')}>
      {children}
    </div>
  )
}
