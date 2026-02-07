// components/FullScreenModal.tsx
import * as React from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import * as S from './styles'
import { useEffect, useState } from 'react'

interface ModalProps {
	isOpen: boolean
	onDismiss: () => void
	children: React.ReactNode
	onClear: () => void
	onSearch: () => void
	isClosing: boolean
}

const ModalFilter = ({
	isOpen,
	onDismiss,
	children,
	onClear,
	onSearch,
	isClosing,
}: ModalProps) => {
	const adjustBodyScroll = () => {
		if (isOpen) {
			document.body.style.overflow = 'hidden'
		} else {
			document.body.style.overflow = 'auto'
		}
	}

	useEffect(() => {
		const handleResize = () => {
			if (typeof window !== 'undefined') {
				adjustBodyScroll()
			}
		}

		if (isOpen) {
			adjustBodyScroll()
		} else {
			document.body.style.overflow = 'auto'
		}

		window.addEventListener('resize', handleResize)
		return () => {
			document.body.style.overflow = 'auto'
			window.removeEventListener('resize', handleResize)
		}
	}, [isOpen])
	return (
		<>
			<Dialog.Root open={isOpen} onOpenChange={onDismiss}>
				<Dialog.Portal>
					{/* <S.Overlay /> */}

					<S.Content closing={isClosing}>
						<S.Header>
							<S.Title>Busque pelo evento</S.Title>
							<S.CloseButton
								onClick={onDismiss}
								name='close-overlay'
								width={23}
								height={23}
							/>
						</S.Header>
						{children}
						<S.Spacer />
						<S.ModalButtonContainer>
							<S.ModalButton isClear onClick={onClear}>
								Limpar
							</S.ModalButton>
							<S.ModalButton onClick={onSearch}>Buscar</S.ModalButton>
						</S.ModalButtonContainer>
					</S.Content>
				</Dialog.Portal>
			</Dialog.Root>
		</>
	)
}

export default ModalFilter
