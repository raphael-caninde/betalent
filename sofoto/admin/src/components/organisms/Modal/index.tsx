import { ChangeEvent, useState } from 'react'

import { ModalModel } from '@/models'
import { WarningIcon } from '@chakra-ui/icons'
import {
	Button,
	Modal as ModalPrimitive,
	ModalBody,
	ModalCloseButton,
	ModalContent,
	ModalFooter,
	ModalHeader,
	ModalOverlay,
	Input,
} from '@chakra-ui/react'
import NiceModal, { useModal } from '@ebay/nice-modal-react'

const Error = NiceModal.create<ModalModel.Error>(
	({ title, message, buttonLabel = 'Fechar' }) => {
		const modal = useModal()

		async function onClose() {
			await modal.hide()
			modal.remove()
		}

		return (
			<ModalPrimitive onClose={onClose} isOpen={modal.visible} isCentered>
				<ModalOverlay />
				<ModalContent maxWidth={{ base: '95%', md: 'md' }}>
					<ModalHeader display='flex' alignItems='center' gap='8px'>
						<WarningIcon color='red.500' />
						{title}
					</ModalHeader>
					<ModalCloseButton />
					<ModalBody>{message}</ModalBody>
					<ModalFooter>
						<Button onClick={onClose}>{buttonLabel}</Button>
					</ModalFooter>
				</ModalContent>
			</ModalPrimitive>
		)
	}
)

const Confirm = NiceModal.create<ModalModel.Confirm>(
	({ title, message, buttonLabel = 'Confirmar', onConfirm, variant }) => {
		const [enabled, setEnabled] = useState(true)

		const modal = useModal()

		async function onClose() {
			setEnabled(true)
			await modal.hide()
			modal.remove()
		}

		return (
			<ModalPrimitive onClose={onClose} isOpen={modal.visible} isCentered>
				<ModalOverlay />
				<ModalContent maxWidth={{ base: '95%', md: 'md' }}>
					<ModalHeader display='flex' alignItems='center' gap='8px'>
						<WarningIcon color='orange.500' />
						{title}
					</ModalHeader>
					<ModalBody>{message}</ModalBody>
					<ModalFooter gap='8px'>
						<Button
							isDisabled={!enabled}
							onClick={async () => {
								setEnabled(false)
								await onConfirm()
								void onClose()
							}}
							variant={variant || 'danger'}
						>
							{buttonLabel}
						</Button>
						<Button onClick={onClose}>Fechar</Button>
					</ModalFooter>
				</ModalContent>
			</ModalPrimitive>
		)
	}
)

const Address = NiceModal.create<ModalModel.Address>(
	({ title, message, address }) => {
		const modal = useModal()

		async function onClose() {
			await modal.hide()
			modal.remove()
		}

		return (
			<ModalPrimitive onClose={onClose} isOpen={modal.visible} isCentered>
				<ModalOverlay />
				<ModalContent maxWidth={{ base: '95%', md: 'md' }}>
					<ModalHeader display='flex' alignItems='center' gap='8px'>
						{title}
					</ModalHeader>
					<ModalBody>
						{message}
						<h2>
							<strong>CEP: </strong>
							{`${address?.cep.substr(0, 5)}-${address?.cep.substr(5, 3)}`}
						</h2>
						<h2>
							<strong>Rua: </strong>
							{address?.address}
						</h2>
						<h2>
							<strong>Número: </strong>
							{address?.number}
						</h2>
						<h2>
							<strong>Bairro: </strong>
							{address?.neighborhood}
						</h2>
						{address?.complement && (
							<h2>
								<strong>Complemento: </strong>
								{address?.complement}
							</h2>
						)}
						<h2>
							<strong>Cidade: </strong>
							{address?.city}
						</h2>
						<h2>
							<strong>Estado: </strong>
							{address?.state}
						</h2>
					</ModalBody>
					<ModalFooter gap='8px'>
						<Button onClick={onClose} variant='brand'>
							Fechar
						</Button>
					</ModalFooter>
				</ModalContent>
			</ModalPrimitive>
		)
	}
)

const ConfirmInputValue = NiceModal.create<ModalModel.ConfirmInputValue>(
	({ title, message, buttonLabel = 'Confirmar', onConfirm, variant }) => {
		const [enabled, setEnabled] = useState(false)
		const [value, setValue] = useState<string>('')

		const modal = useModal()

		async function onClose() {
			setEnabled(false)
			setValue('')
			await modal.hide()
			modal.remove()
		}

		const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
			setValue(event.target.value)
		}

		return (
			<ModalPrimitive onClose={onClose} isOpen={modal.visible} isCentered>
				<ModalOverlay />
				<ModalContent maxWidth={{ base: '95%', md: 'md' }}>
					<ModalHeader display='flex' alignItems='center' gap='8px'>
						<WarningIcon color='orange.500' />
						{title}
					</ModalHeader>
					<ModalBody>{message}</ModalBody>

					<Input
						type='text'
						maxWidth='400px'
						display='flex'
						margin='0 auto'
						gap='8px'
						placeholder='Código de rastreamento'
						value={value}
						onChange={handleInputChange}
						onKeyUp={(e) => {
							if (e.currentTarget.value.length > 0) {
								setEnabled(true)
							} else {
								setEnabled(false)
							}
						}}
					/>

					<ModalFooter gap='8px'>
						<Button
							isDisabled={!enabled}
							onClick={async () => {
								setEnabled(false)
								await onConfirm(value)
								void onClose()
							}}
							variant={variant || 'danger'}
						>
							{buttonLabel}
						</Button>
						<Button onClick={onClose}>Fechar</Button>
					</ModalFooter>
				</ModalContent>
			</ModalPrimitive>
		)
	}
)

const ConfirmWInput = NiceModal.create<ModalModel.ConfirmWInput>(
	({
		title,
		message,
		buttonLabel = 'Confirmar',
		confirmText,
		onConfirm,
		variant,
	}) => {
		const [enabled, setEnabled] = useState(false)

		const modal = useModal()

		async function onClose() {
			setEnabled(false)
			await modal.hide()
			modal.remove()
		}

		return (
			<ModalPrimitive onClose={onClose} isOpen={modal.visible} isCentered>
				<ModalOverlay />
				<ModalContent maxWidth={{ base: '95%', md: 'md' }}>
					<ModalHeader display='flex' alignItems='center' gap='8px'>
						<WarningIcon color='orange.500' />
						{title}
					</ModalHeader>
					<ModalBody>{message}</ModalBody>
					<ModalBody display='flex' gap='8px' userSelect='none'>
						Para excluir este evento digite &quot;{confirmText}&quot; na caixa
						abaixo
					</ModalBody>
					<Input
						type='text'
						maxWidth='400px'
						display='flex'
						margin='0 auto'
						gap='8px'
						onKeyUp={(e) => {
							if (e.currentTarget.value === confirmText) {
								setEnabled(true)
							} else {
								setEnabled(false)
							}
						}}
					/>

					<ModalFooter gap='8px'>
						<Button
							isDisabled={!enabled}
							onClick={async () => {
								setEnabled(false)
								await onConfirm()
								void onClose()
							}}
							variant={variant || 'danger'}
						>
							{buttonLabel}
						</Button>
						<Button onClick={onClose}>Fechar</Button>
					</ModalFooter>
				</ModalContent>
			</ModalPrimitive>
		)
	}
)

const Modal = { Error, Confirm, ConfirmWInput, Address, ConfirmInputValue }

export default Modal
