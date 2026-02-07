import { type AlertDialogPortalProps, Portal } from '@radix-ui/react-alert-dialog'
import type { JSX } from 'react'

export function ModalPortal({ children, ...props }: AlertDialogPortalProps): JSX.Element {
  return (
    <Portal data-cm-component="modal-portal" {...props}>
      {children}
    </Portal>
  )
}
