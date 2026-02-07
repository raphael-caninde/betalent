// TODO: refactor verifications

import { MdOutlineDangerous } from 'react-icons/md'

import { uploadImageCreators } from '@/store/ducks/uploadImage'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { CheckCircleIcon, WarningTwoIcon } from '@chakra-ui/icons'
import {
	Modal as ModalPrimitive,
	ModalBody,
	ModalContent,
	ModalHeader,
	ModalOverlay,
	ModalFooter,
	UnorderedList,
	ListItem,
	Button,
	Icon,
} from '@chakra-ui/react'
import NiceModal, { useModal } from '@ebay/nice-modal-react'

const CompletedModal = NiceModal.create<{ step: 'preparing' | 'uploading' }>(
	({ step }) => {
		const dispatch = useAppDispatch()
		const { uploadImage } = useAppSelector((state) => state)
		const modal = useModal()

		const onClose = async () => {
			dispatch(uploadImageCreators.reset())
			await modal.hide()
			modal.remove()
		}

		const isPreparing = step === 'preparing'

		const preparingState = uploadImage.preparing
		const uploadingState = uploadImage.uploading

		const someImageUploaded =
			preparingState.processed +
				uploadingState.processed -
				(preparingState.failed.length + uploadingState.failed.length) >=
			1

		const hasErrors =
			preparingState.failed.length + uploadingState.failed.length > 0

		return (
			<ModalPrimitive
				onClose={onClose}
				isOpen={modal.visible}
				isCentered
				closeOnEsc={false}
				closeOnOverlayClick={false}
			>
				<ModalOverlay />
				<ModalContent
					maxWidth={{ base: '95%', md: '500px' }}
					maxH='75%'
					overflowY='auto'
				>
					<ModalHeader display='flex' alignItems='center' gap='8px'>
						{(() => {
							if (!someImageUploaded) {
								return (
									<>
										<Icon as={MdOutlineDangerous} color='red.500' />
										As imagens não puderam ser enviadas
									</>
								)
							}

							if (hasErrors) {
								return (
									<>
										<WarningTwoIcon color='orange.500' />
										Imagens enviadas com erros
									</>
								)
							}

							return (
								<>
									<CheckCircleIcon />
									Imagens enviadas
								</>
							)
						})()}
					</ModalHeader>

					<ModalBody>
						{(() => {
							if (!hasErrors) {
								if (isPreparing) {
									return (
										<>
											Feche o modal para continuar
											<br />
										</>
									)
								}

								return <>Todas as imagens foram enviadas com sucesso!</>
							}

							return (
								<>
									{someImageUploaded && 'As imagens estão prontas!'}
									{someImageUploaded && <br />}
									{someImageUploaded ? 'Porém as' : 'As'} seguintes imagens não
									puderam ser {isPreparing ? 'preparadas' : 'enviadas'}:
									<UnorderedList>
										{preparingState.failed.map((filename) => (
											<ListItem key={`error-${filename}`}>{filename}</ListItem>
										))}
										{uploadingState.failed.map((filename) => (
											<ListItem key={`error-${filename}`}>{filename}</ListItem>
										))}
									</UnorderedList>
								</>
							)
						})()}
					</ModalBody>
					<ModalFooter>
						<Button onClick={onClose}>Fechar</Button>
					</ModalFooter>
				</ModalContent>
			</ModalPrimitive>
		)
	}
)

export default CompletedModal
