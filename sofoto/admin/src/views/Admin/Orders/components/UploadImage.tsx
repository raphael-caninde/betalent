import { useRef, useState } from 'react'
import { useDropzone } from 'react-dropzone'

import { Modal } from '@/components/organisms'
import { Formatters } from '@/helpers'
import BlobToBuffer from '@/helpers/BlobToBuffer'
import { OrderService } from '@/services'
import { uploadImageCreators } from '@/store/ducks/uploadImage'
import { useAppDispatch } from '@/store/hooks'
import { CloseIcon } from '@chakra-ui/icons'
import {
	Box,
	Button,
	Flex,
	FormControl,
	Modal as ModalPrimitive,
	ModalBody,
	ModalCloseButton,
	ModalContent,
	ModalFooter,
	ModalHeader,
	ModalOverlay,
	useColorModeValue,
	Text,
	IconButton,
} from '@chakra-ui/react'
import NiceModal, { useModal } from '@ebay/nice-modal-react'
import { ExifParserFactory } from 'ts-exif-parser'

import CompletedModal from '../../EventUploadImage/components/CompletedModal'
import ProgressModal from '../../EventUploadImage/components/ProgressModal'

const messages = {
	title: 'Enviar Foto',
	name: 'Foto',
	namePlaceholder: 'Selecione uma foto',
	close: 'Fechar',
}

const UploadImage = NiceModal.create<{
	imageId: number
	orderId: number
	imageCode: string
	takenAt: string
}>(({ imageId, orderId, imageCode, takenAt }) => {
	const modal = useModal()
	const dispatch = useAppDispatch()

	const inputBgColor = useColorModeValue('secondaryGray.200', 'navy.900')
	const inputBorderColor = useColorModeValue('navy.900', 'secondaryGray.200')

	const progressModal = useModal(ProgressModal)
	const completedModal = useModal(CompletedModal)

	const { execute: uploadImage, isLoading } = OrderService.uploadImage()

	const [file, setFile] = useState<Blob | null>(null)
	const forceUpload = useRef(false)
	const { getRootProps, getInputProps } = useDropzone({
		maxFiles: 1,
		accept: {
			'image/jpg': ['.jpg'],
		},
		onDrop: async (acceptedFiles) => {
			setFile(acceptedFiles[0])
		},
	})

	async function onClose() {
		setFile(null)
		await modal.hide()
		modal.remove()
	}

	async function onSubmit() {
		if (file) {
			const buffer = await BlobToBuffer(file)
			const parser = ExifParserFactory.create(buffer).parse()

			if (
				!forceUpload.current &&
				(imageCode !==
					file.name
						.split(/IMG|JF5/)
						.slice(-1)[0]
						.replace('.jpg', '')
						.replace(/\D/g, '') ||
					Formatters.unixToDate(parser.tags!.DateTimeOriginal!, 2) !== takenAt)
			) {
				await NiceModal.show(Modal.Confirm, {
					title: 'Imagem com dados incorretos!',
					message:
						'O código ou a data da imagem não conferem, deseja fazer o upload mesmo assim?',
					buttonLabel: 'Enviar',
					onConfirm: async () => {
						forceUpload.current = true
						await onSubmit()
						await modal.hide()
					},
				})
			}

			dispatch(
				uploadImageCreators.init({ step: 'uploading', total: file.length })
			)
			void progressModal.show({ step: 'uploading' })

			await uploadImage({
				orderId,
				imageId,
				imageCode,
				file,
			})

			void progressModal.hide()

			void completedModal.show({ step: 'uploading' })

			setFile(null)
			await modal.hide()
			modal.remove()
		}
	}

	return (
		<ModalPrimitive onClose={onClose} isOpen={modal.visible} isCentered>
			<ModalOverlay />
			<form onSubmit={onSubmit}>
				<ModalContent
					maxWidth={{ base: '95%', md: '600px' }}
					maxH={{ base: '75%' }}
					overflowY='auto'
				>
					<ModalHeader display='flex' alignItems='center' gap='8px'>
						{messages.title}
					</ModalHeader>
					<ModalCloseButton />
					{file ? (
						<Flex direction='row' justifyContent='center' alignItems='center'>
							<Text fontSize='md' textAlign='center' fontWeight='bold'>
								{file?.name}
							</Text>
							<IconButton
								aria-label='Remover imagem'
								icon={<CloseIcon />}
								variant='unstyled'
								color='red.500'
								onClick={() => {
									setFile(null)
								}}
							/>
						</Flex>
					) : (
						<ModalBody>
							<Flex gap='12px' direction='column'>
								<FormControl>
									<Box
										bg={inputBgColor}
										{...getRootProps({ className: 'dropzone' })}
										borderRadius='16px'
										py='60px'
										display='flex'
										alignItems='center'
										justifyContent='center'
										cursor='pointer'
										border='2px solid'
										borderColor={inputBorderColor}
										borderStyle='dashed'
										mb='6'
									>
										<input {...getInputProps()} />
										<p>Arraste a imagem ou clique aqui</p>
									</Box>
								</FormControl>
							</Flex>
						</ModalBody>
					)}
					<ModalFooter gap='16px'>
						<Button
							isLoading={isLoading}
							variant='brand'
							onClick={onSubmit}
							disabled={isLoading}
						>
							{messages.title}
						</Button>
						<Button onClick={onClose} variant='light'>
							{messages.close}
						</Button>
					</ModalFooter>
				</ModalContent>
			</form>
		</ModalPrimitive>
	)
})

export default UploadImage
