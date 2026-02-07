import React from 'react'

import * as Dialog from '@radix-ui/react-dialog'

import { DialogContent, DialogOverlay, DialogRoot } from './styles'

type PropsModal = {
	children: JSX.Element
	open: boolean
}

export const DialogDemo = ({ children, open, ...props }: PropsModal) => (
	<DialogRoot open={open}>
		<Dialog.Portal>
			<DialogOverlay />
			<DialogContent style={{ ...props }}>{children}</DialogContent>
		</Dialog.Portal>
	</DialogRoot>
)
