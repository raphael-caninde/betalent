import { type AlertDialogOverlayProps, Overlay } from '@radix-ui/react-alert-dialog'
import { forwardRef, type JSX, type Ref } from 'react'
import { cn } from '../cn'

export const ModalOverlay = forwardRef<HTMLDivElement, AlertDialogOverlayProps>(
  ({ children, className, ...props }, ref: Ref<HTMLDivElement>): JSX.Element => {
    return (
      <Overlay
        ref={ref}
        className={cn('cm-modal-overlay', className)}
        data-cm-component="modal-overlay"
        {...props}
      >
        {children}
      </Overlay>
    )
  },
)
