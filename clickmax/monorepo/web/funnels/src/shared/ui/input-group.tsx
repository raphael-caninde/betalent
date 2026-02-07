import { cn } from '../lib/classnames.js'

export function InputGroup({ children, className }: WindComponent) {
  return (
    <div className={cn(className, 'flex w-full flex-col gap-2 [&_.cm-error-field]:mt-0')}>
      {children}
    </div>
  )
}
