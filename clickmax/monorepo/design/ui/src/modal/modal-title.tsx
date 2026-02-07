import { type AlertDialogTitleProps, Title } from '@radix-ui/react-alert-dialog'
import { forwardRef, type JSX, type Ref } from 'react'
import { cn } from '../cn'

export const ModalTitle = forwardRef<HTMLHeadingElement, AlertDialogTitleProps>(
  ({ children, className, ...props }, ref: Ref<HTMLHeadingElement>): JSX.Element => {
    return (
      <Title
        ref={ref}
        className={cn('cm-modal-title', className)}
        data-cm-component="modal-title"
        {...props}
      >
        {children}
      </Title>
    )
  },
)
