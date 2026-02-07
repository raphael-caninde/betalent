import { type AlertDialogProps, Root } from '@radix-ui/react-alert-dialog'
import type { JSX } from 'react'

export function ModalRoot({ children, ...props }: AlertDialogProps): JSX.Element {
  return (
    <Root data-cm-component="modal" {...props}>
      {children}
    </Root>
  )
}
