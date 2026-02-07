import { type AlertDialogTriggerProps, Trigger } from '@radix-ui/react-alert-dialog'
import { forwardRef, type JSX, type Ref } from 'react'
import { cn } from '../cn'

export const ModalTrigger = forwardRef<HTMLButtonElement, AlertDialogTriggerProps>(
  ({ children, className, ...props }, ref: Ref<HTMLButtonElement>): JSX.Element => {
    return (
      <Trigger
        ref={ref}
        data-cm-component="modal-trigger"
        className={cn('cm-modal-trigger', className)}
        {...props}
      >
        {children}
      </Trigger>
    )
  },
)
