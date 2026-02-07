'use client'

import React from 'react'

import * as Dialog from '@radix-ui/react-dialog'

import {
	DialogContent,
	DialogOverlay,
	DialogRoot,
	ButtonClose,
	AlertCepContainer,
} from './styles'
import { Button, Icon } from '@/components/atoms'

type PropsModal = {
	open: boolean
	setIsOpen: React.Dispatch<React.SetStateAction<boolean>>
}

export const ModalValidCep = ({
	open,
	setIsOpen,

	...props
}: PropsModal) => {
	return (
		<DialogRoot open={open}>
			<Dialog.Portal>
				<DialogOverlay
					onClick={() => {
						setIsOpen(false)
					}}
				/>
				<DialogContent style={{ ...props }}>
					<ButtonClose
						onClick={() => {
							setIsOpen(false)
						}}
					>
						<Icon name='dismiss-20' width='26' height='26' />
					</ButtonClose>

					<AlertCepContainer>
						<Icon name='alert-cep' width='187' height='182' />
						<h2>Não há entrega disponível para sua região!</h2>
						<p>
							Por favor, entre em contato conosco pelo whatsapp, para verificar
							se há outra possibilidade de entrega de nossos produtos em sua
							localidade.
						</p>
						<a
							href='https://api.whatsapp.com/send?phone=5511984737591'
							target='_blank'
						>
							<Button green>
								Contato via Whatsapp
								<Icon name='whatsapp' width='18' height='18' />
							</Button>
						</a>
					</AlertCepContainer>
				</DialogContent>
			</Dialog.Portal>
		</DialogRoot>
	)
}
