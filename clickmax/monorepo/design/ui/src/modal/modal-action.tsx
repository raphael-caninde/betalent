import { Action, type AlertDialogActionProps } from '@radix-ui/react-alert-dialog'
import { forwardRef, type JSX, type Ref } from 'react'
import { cn } from '../cn'

export const ModalAction = forwardRef<HTMLButtonElement, AlertDialogActionProps>(
  ({ children, className, ...props }, ref: Ref<HTMLButtonElement>): JSX.Element => {
    return (
      <Action
        ref={ref}
        className={cn('cm-modal-action', className)}
        data-cm-component="modal-action"
        {...props}
      >
        {children}
      </Action>
    )
  },
)
