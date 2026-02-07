import { type AlertDialogCancelProps, Cancel } from '@radix-ui/react-alert-dialog'
import { forwardRef, type JSX, type Ref } from 'react'
import { cn } from '../cn'

export const ModalCancel = forwardRef<HTMLButtonElement, AlertDialogCancelProps>(
  ({ children, className, ...props }, ref: Ref<HTMLButtonElement>): JSX.Element => {
    return (
      <Cancel
        ref={ref}
        className={cn('cm-modal-cancel', className)}
        data-cm-component="modal-cancel"
        {...props}
      >
        {children}
      </Cancel>
    )
  },
)
