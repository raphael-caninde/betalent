import { type AlertDialogDescriptionProps, Description } from '@radix-ui/react-alert-dialog'
import { forwardRef, type JSX, type Ref } from 'react'
import { cn } from '../cn'

export const ModalDescription = forwardRef<HTMLDivElement, AlertDialogDescriptionProps>(
  ({ children, className, ...props }, ref: Ref<HTMLDivElement>): JSX.Element => {
    return (
      <Description
        ref={ref}
        className={cn('cm-modal-description', className)}
        data-cm-component="modal-description"
        {...props}
      >
        {children}
      </Description>
    )
  },
)
