import { cn } from '@/shared/lib/classnames'
import { nodeWidth } from '../../lib/builder-constants'

interface NodeBoxProps extends React.ComponentPropsWithoutRef<'div'> {
  collidedNode: boolean
}

export function NodeBox({ children, className, collidedNode, ...props }: NodeBoxProps) {
  return (
    <div
      className={cn('group relative rounded-3xl bg-container-background shadow-nodeNew', className)}
      {...props}
      style={{
        opacity: collidedNode ? '0.5' : '1',
        width: nodeWidth,
        ...props.style,
      }}
    >
      {children}
    </div>
  )
}
