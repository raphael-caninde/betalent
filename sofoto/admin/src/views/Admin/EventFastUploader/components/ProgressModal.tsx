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

const ProgressModal = NiceModal.create(() => {
	const { uploadImage } = useAppSelector((state) => state)
	const modal = useModal()

	const onClose = async () => {
		await modal.hide()
		modal.remove()
	}

	const currentStateUploading = uploadImage.uploading
	const currentStatePreparing = uploadImage.preparing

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
					Processando
				</ModalHeader>
				<ModalBody>
					{`Por favor aguarde. Este modal fechará automaticamente quando
						 todas as imagens tiverem sido enviadas`}

					<Box mt='4'>
						<Text fontWeight='bold'>Preparados</Text>
						<Text mb='2' textAlign='center'>
							{currentStatePreparing.processed} de {currentStatePreparing.total}
						</Text>
						<Progress
							value={currentStatePreparing.progress}
							w='full'
							hasStripe
						/>
					</Box>

					<Box mt='4'>
						<Text fontWeight='bold'>Enviados</Text>
						<Text mb='2' textAlign='center'>
							{currentStateUploading.processed} de {currentStateUploading.total}
						</Text>
						<Progress
							value={currentStateUploading.progress}
							w='full'
							hasStripe
						/>
					</Box>
				</ModalBody>
				<ModalFooter />
			</ModalContent>
		</ModalPrimitive>
	)
})

export default ProgressModal
