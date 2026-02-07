import { useEffect } from 'react'
import { useDropzone } from 'react-dropzone'
import { useNavigate, useParams } from 'react-router-dom'

import { S3_WATERMARK_URL } from '@/constants/appConfig'
import { Formatters, Watermark } from '@/helpers'
import BlobToBuffer from '@/helpers/BlobToBuffer'
import { PreviewModel } from '@/models'
import { watermarkRepository } from '@/repositories'
import { eventService, previewService } from '@/services'
import { uploadImageCreators } from '@/store/ducks/uploadImage'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { Loading } from '@/views/Loading'
import { Box, Text, useColorModeValue } from '@chakra-ui/react'
import { useModal } from '@ebay/nice-modal-react'
import imageCompression from 'browser-image-compression'
import exifr from 'exifr'
import { ExifParserFactory } from 'ts-exif-parser'

import CompletedModal from './components/CompletedModal'
import ProgressModal from './components/ProgressModal'

export default function EventFastUploader() {
	const { id: eventId } = useParams()
	const navigate = useNavigate()

	const dispatch = useAppDispatch()

	const {
		navigation,
		auth: { user },
	} = useAppSelector((state) => state)
	const _user = user!
	const { execute: verifyTags } = previewService.verifyTags()
	const progressModal = useModal(ProgressModal)
	const completedModal = useModal(CompletedModal)

	const { data: eventInfo, isLoading } = eventService.show({
		id: Number(eventId),
	})

	const { data: waterMarkData, isSuccess: isSuccessWaterMark } =
		watermarkRepository.useListWaterMarkQuery({
			teamId: _user.team.id,
		})

	const { execute: uploadImage } = previewService.fastUploadImage()

	const { getRootProps, getInputProps } = useDropzone({
		accept: {
			'image/jpg': ['.jpg'],
		},
		onDrop: async (acceptedFiles) => {
			dispatch(
				uploadImageCreators.init({
					step: 'preparing',
					total: acceptedFiles.length,
				})
			)

			const options = {
				maxSizeMB: 1,
				maxWidthOrHeight: 1920,
				useWebWorker: true,
				alwaysKeepResolution: true,
			}

			void progressModal.show()

			const images: Array<PreviewModel.File> = []
			const processingPromises = acceptedFiles.map(async (file) => {
				try {
					const watermarkHandler = new Watermark(file)
					const buffer = await BlobToBuffer(file)

					const metadata = ExifParserFactory.create(buffer)
						.enableBinaryFields(true)
						.enablePointers(true)
						.enableReturnTags(true)
						.parse()
					const iptc = await exifr.parse(buffer, { iptc: true })

					const dateTimeOriginal = metadata.tags!.DateTimeOriginal!
					const imageCode = file.name
						.split(/IMG|JF5/)
						.slice(-1)[0]
						.replace('.jpg', '')

					const image = await watermarkHandler.withImageAndText({
						image: {
							path: {
								horizontal: `${S3_WATERMARK_URL}${
									waterMarkData?.horizontal.link
								}?${new Date()}`,
								vertical: `${S3_WATERMARK_URL}${
									waterMarkData?.vertical.link
								}?${new Date()}`,
							},
						},
						texts: [
							{
								text: imageCode,
								coordinates: {
									horizontal: { x: 350, y: 400 },
									vertical: { x: 230, y: 533 },
								},
								style: {
									family: 'Arial',
									size: '20px',
									color: '#000',
								},
							},
							{
								text: Formatters.unixToDate(dateTimeOriginal, 4),
								coordinates: {
									horizontal: { x: 300, y: 426 },
									vertical: { x: 180, y: 564 },
								},
								style: {
									family: 'Arial',
									size: '20px',
								},
							},
						],
					})

					// eslint-disable-next-line @typescript-eslint/no-unused-vars
					const [_, compressedFile] = await Promise.all([
						await verifyTags({
							tags: Array.isArray(iptc.Keywords)
								? iptc.Keywords
								: [iptc.Keywords],
						}),
						await imageCompression(image as File, options),
					])

					dispatch(
						uploadImageCreators.processed({
							step: 'preparing',
						})
					)

					const imageFile: PreviewModel.File = Object.assign(compressedFile, {
						name: file.name,
						preview: URL.createObjectURL(compressedFile),
						code: imageCode,
						takenAt: Formatters.unixToDate(dateTimeOriginal, 1),
						tags: Array.isArray(iptc.Keywords)
							? iptc.Keywords
							: [iptc.Keywords],
					})

					images.push(imageFile)

					dispatch(
						uploadImageCreators.init({
							step: 'uploading',
							total: images.length,
						})
					)

					await uploadImage({
						id: Number(eventId),
						file: imageFile,
					})
				} catch (error) {
					if (error instanceof Error) {
						dispatch(
							uploadImageCreators.processed({
								step: 'preparing',
								error: {
									filename: `${file.name} - ${error.message}`,
								},
							})
						)
					} else {
						dispatch(
							uploadImageCreators.processed({
								step: 'preparing',
								error: {
									filename: `${file.name} - Erro no upload`,
								},
							})
						)
					}
				}
			})

			await Promise.all(processingPromises)
			void progressModal.hide()
			void completedModal.show({ step: 'uploading' })
		},
	})

	const inputBgColor = useColorModeValue('secondaryGray.200', 'navy.900')
	const inputBorderColor = useColorModeValue('navy.900', 'secondaryGray.200')

	useEffect(() => {
		if (isSuccessWaterMark) {
			if (
				!waterMarkData ||
				waterMarkData?.horizontal.link === '' ||
				waterMarkData?.vertical.link === ''
			) {
				navigate('/configuracao')
			}
		}
	}, [isSuccessWaterMark, navigate, waterMarkData])

	if (navigation.loading || !eventInfo || isLoading) {
		return <Loading minH='calc(100vh - 130px)' />
	}

	return (
		<Box pt={{ base: '130px', md: '80px', xl: '80px' }}>
			<Box
				display='flex'
				flexDirection='column'
				alignItems='center'
				justifyContent='center'
			>
				<Text color='gray.400' fontSize='sm' fontWeight='400'>
					A dimensão da imagem vertical deve ser 533x800 pixels.
				</Text>
				<Text color='gray.400' fontSize='sm' fontWeight='400'>
					A dimensão da imagem horizontal deve ser 800x533 pixels.
				</Text>
			</Box>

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
				<p>Arraste as imagens ou clique aqui</p>
			</Box>
		</Box>
	)
}
