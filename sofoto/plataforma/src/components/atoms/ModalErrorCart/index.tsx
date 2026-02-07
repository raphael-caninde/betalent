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
import { InsertImageItemCartRequest } from '@/models/cart.model'
import CartService from '@/services/cartService'
import { useRouter } from 'next/navigation'

export type PropsModalErrorCart = {
	open: InsertImageItemCartRequest | undefined

	setIsOpen: React.Dispatch<
		React.SetStateAction<InsertImageItemCartRequest | undefined>
	>
}

export const ModalErrorCart = ({
	open,
	setIsOpen,

	...props
}: PropsModalErrorCart) => {
	const router = useRouter()

	const handleBuy = async () => {
		if (open && open.token) {
			try {
				await CartService.insertCartImageItems({ ...open, overwrite: true })
				if (open.item.eventImages.imagesId[0]) {
					router.push('/carrinho')
				}
			} catch {}
		} else {
			const currentUrl = window.location.href
			router.push(`/entrar?callbackUrl=${currentUrl}`)
		}
	}

	return (
		<DialogRoot open={!!open}>
			<Dialog.Portal>
				<DialogOverlay
					onClick={() => {
						setIsOpen(undefined)
					}}
				/>
				<DialogContent style={{ ...props }}>
					<ButtonClose
						onClick={() => {
							setIsOpen(undefined)
						}}
					>
						<Icon name='dismiss-20' width='26' height='26' />
					</ButtonClose>

					<AlertCepContainer>
						<Icon name='alert-cep' width='187' height='182' />
						<h2>Itens no carrinho de outra empresa!</h2>
						<p>
							Informamos que você tem itens de outra empresa no carrinho. Ao
							clicar no botão ‘Limpar e Continuar’, os itens atuais serão
							apagados e você poderá adicionar novos itens.
						</p>

						<Button green onClick={handleBuy}>
							Limpar e Continuar
						</Button>
					</AlertCepContainer>
				</DialogContent>
			</Dialog.Portal>
		</DialogRoot>
	)
}
