import { type AlertDialogContentProps, Content } from '@radix-ui/react-alert-dialog'
import { forwardRef, type JSX, type Ref } from 'react'
import { cn } from '../cn'

export const ModalContent = forwardRef<HTMLDivElement, AlertDialogContentProps>(
  ({ children, className, ...props }, ref: Ref<HTMLDivElement>): JSX.Element => {
    return (
      <Content
        ref={ref}
        className={cn('cm-modal-content', className)}
        data-cm-component="modal-content"
        {...props}
      >
        {children}
      </Content>
    )
  },
)
