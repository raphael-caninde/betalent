import { useAppSelector } from '@/store/hooks'
import {
	Modal as ModalPrimitive,
	ModalBody,
	ModalContent,
	ModalHeader,
	ModalOverlay,
	ModalFooter,
	Progress,
	Box,
	Text,
} from '@chakra-ui/react'
import NiceModal, { useModal } from '@ebay/nice-modal-react'

const ProgressModal = NiceModal.create<{ step: 'preparing' | 'uploading' }>(
	({ step }) => {
		const { uploadImage } = useAppSelector((state) => state)
		const modal = useModal()

		const onClose = async () => {
			await modal.hide()
			modal.remove()
		}

		const isPreparing = step === 'preparing'

		const currentState = uploadImage[step]

		return (
			<ModalPrimitive
				onClose={onClose}
				isOpen={modal.visible}
				isCentered
				closeOnEsc={false}
				closeOnOverlayClick={false}
			>
				<ModalOverlay />
				<ModalContent maxWidth={{ base: '95%', md: 'md' }}>
					<ModalHeader display='flex' alignItems='center' gap='8px'>
						{isPreparing ? 'Preparando' : 'Enviando'}
					</ModalHeader>
					<ModalBody>
						{`Por favor aguarde. Este modal fechará automaticamente quando as imagens ${
							isPreparing ? 'estiverem prontas' : 'forem enviadas'
						}.`}

						<Box mt='4'>
							<Text mb='2' textAlign='center'>
								{currentState.processed} de {currentState.total}
							</Text>
							<Progress value={currentState.progress} w='full' hasStripe />
						</Box>
					</ModalBody>
					<ModalFooter />
				</ModalContent>
			</ModalPrimitive>
		)
	}
)

export default ProgressModal
