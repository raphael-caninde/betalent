import * as React from 'react'
import { cn } from '../lib/classnames'

const CloseButton = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    icon: React.ElementType
  }
>(({ children, className, icon: Icon, ...props }, ref) => (
  <button
    ref={ref}
    className={cn(
      'absolute top-8 right-4 rounded-full bg-[#F9FAFB] ring-offset-white focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-1 disabled:pointer-events-none data-[state=open]:text-muted-foreground',
      className,
    )}
    {...props}
  >
    <Icon />
  </button>
))

CloseButton.displayName = 'CloseButton'

export { CloseButton }
