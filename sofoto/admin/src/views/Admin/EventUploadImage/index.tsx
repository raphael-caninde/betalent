import { useEffect, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { TiDeleteOutline } from 'react-icons/ti'
import Masonry, { ResponsiveMasonry } from 'react-responsive-masonry'
import { useNavigate, useParams } from 'react-router-dom'

import { CustomSelect } from '@/components/atoms'
import { S3_WATERMARK_URL } from '@/constants/appConfig'
import { Formatters, Watermark } from '@/helpers'
import BlobToBuffer from '@/helpers/BlobToBuffer'
import { useTags } from '@/hooks'
import { PreviewModel } from '@/models'
import { watermarkRepository } from '@/repositories'
import { eventService, filtersService, previewService } from '@/services'
import { uploadImageCreators } from '@/store/ducks/uploadImage'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { Loading } from '@/views/Loading'
import {
	Box,
	Button,
	Flex,
	FormControl,
	FormLabel,
	Icon,
	Image,
	Text,
	useColorModeValue,
} from '@chakra-ui/react'
import { useModal } from '@ebay/nice-modal-react'
import imageCompression from 'browser-image-compression'
import { ExifParserFactory } from 'ts-exif-parser'

import CompletedModal from './components/CompletedModal'
import ProgressModal from './components/ProgressModal'

export default function EventUploadImage() {
	const { id: eventId } = useParams()
	const navigate = useNavigate()
	const dispatch = useAppDispatch()

	const {
		navigation,
		auth: { user },
	} = useAppSelector((state) => state)
	const _user = user!

	const progressModal = useModal(ProgressModal)
	const completedModal = useModal(CompletedModal)

	const { data: eventInfo, isLoading } = eventService.show({
		id: Number(eventId),
	})

	const [files, setFiles] = useState<Array<PreviewModel.File>>([])

	const { mainTypeTags, subTypeTags, genericTags } = useTags()

	const { generic, mainTypes, subTypes } = filtersService.listAllTags({
		mainTypeId: mainTypeTags?.selected?.value,
	})

	const { data: waterMarkData, isSuccess: isSuccessWaterMark } =
		watermarkRepository.useListWaterMarkQuery({
			teamId: _user.team.id,
		})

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

			void progressModal.show({ step: 'preparing' })

			const images: Array<PreviewModel.File> = []

			for await (const file of acceptedFiles) {
				try {
					const watermarkHandler = new Watermark(file)
					const buffer = await BlobToBuffer(file)

					const metadata = ExifParserFactory.create(buffer)
						.enableBinaryFields(true)
						.enablePointers(true)
						.enableReturnTags(true)
						.parse()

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

					const compressedFile = await imageCompression(image as File, options)

					images.push(
						Object.assign(compressedFile, {
							name: file.name,
							preview: URL.createObjectURL(compressedFile),
							code: imageCode,
							takenAt: Formatters.unixToDate(dateTimeOriginal, 1),
						})
					)

					dispatch(
						uploadImageCreators.processed({
							step: 'preparing',
						})
					)
				} catch (error) {
					dispatch(
						uploadImageCreators.processed({
							step: 'preparing',
							error: { filename: file.name },
						})
					)
				}
			}

			void progressModal.hide()
			void completedModal.show({ step: 'preparing' })

			setFiles((current) => {
				const withoutDupes = [...current].filter((file) => {
					return !images.find(({ code }) => code === file.code)
				})

				return [...withoutDupes, ...images]
			})
		},
	})

	const { execute: uploadImage } = previewService.uploadImage()

	const inputBgColor = useColorModeValue('secondaryGray.200', 'navy.900')
	const inputBorderColor = useColorModeValue('navy.900', 'secondaryGray.200')
	const mainColor = useColorModeValue('secondaryGray.400', 'navy.800')

	async function onSubmit() {
		if (!mainTypeTags.selected || (subTypes && !subTypeTags.selected)) {
			return
		}

		dispatch(
			uploadImageCreators.init({ step: 'uploading', total: files.length })
		)
		void progressModal.show({ step: 'uploading' })

		for await (const file of files) {
			await uploadImage({
				id: Number(eventId),
				file,
				tags: {
					generic: genericTags.selected
						? genericTags.selected.map(({ value }) => value)
						: [],
					mainType: mainTypeTags.selected.value,
					subType: subTypeTags?.selected?.value,
				},
			})
		}

		void progressModal.hide()

		void completedModal.show({ step: 'uploading' })
		setFiles([])
	}

	const unloadHandler = (event: BeforeUnloadEvent) => {
		event.preventDefault()
		event.returnValue = ''
	}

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

	useEffect(() => {
		if (files.length > 0) {
			window.addEventListener('beforeunload', unloadHandler)
		}

		return () => {
			window.removeEventListener('beforeunload', unloadHandler)
		}
	}, [files])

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

			{files.length > 0 && (
				<Flex mb='32px' gap='36px' flexWrap='wrap'>
					<FormControl maxW='max-content'>
						<FormLabel>Tipo da moto</FormLabel>
						<CustomSelect
							value={mainTypeTags.selected}
							onChange={(newValue) => {
								mainTypeTags.dispatch(newValue as typeof mainTypeTags.selected)
								subTypeTags.reset()
							}}
							placeholder='Selecione um tipo'
							variant='filled'
							options={mainTypes}
						/>
					</FormControl>

					{mainTypeTags.selected && (
						<>
							{subTypes && (
								<FormControl maxW='max-content'>
									<FormLabel>Subtipo da moto</FormLabel>
									<CustomSelect
										key={`subtype-select-${subTypeTags.selected?.value}`}
										value={subTypeTags.selected}
										onChange={(newValue) =>
											subTypeTags.dispatch(
												newValue as typeof subTypeTags.selected
											)
										}
										placeholder='Selecione um subtipo'
										variant='filled'
										options={subTypes}
									/>
								</FormControl>
							)}

							<FormControl maxW='max-content'>
								<FormLabel>Tags</FormLabel>
								<CustomSelect
									value={genericTags.selected}
									onChange={(newValue) =>
										genericTags.dispatch(
											newValue as typeof genericTags.selected
										)
									}
									placeholder='Selecione uma ou mais tags'
									variant='filled'
									isMulti
									options={generic}
								/>
							</FormControl>
						</>
					)}

					<Button
						variant='brand'
						alignSelf='end'
						marginLeft='auto'
						onClick={onSubmit}
						isDisabled={
							!mainTypeTags.selected || (subTypes && !subTypeTags.selected)
						}
					>
						Enviar Imagens
					</Button>
				</Flex>
			)}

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

			<ResponsiveMasonry
				columnsCountBreakPoints={{ 350: 1, 750: 2, 900: 3, 1500: 4, 2500: 5 }}
			>
				<Masonry gutter='16px'>
					{files.map((file, index) => (
						<Box key={`${file.name}-${index}`} position='relative'>
							<Button
								position='absolute'
								bg={mainColor}
								p='0px !important'
								top='-8px'
								right='-10px'
								borderRadius='50%'
								minW='30px'
								h='30px'
								_hover={{ bg: mainColor }}
								onClick={() =>
									setFiles(() => {
										const newImages = files.filter((f) => f !== file)

										return newImages
									})
								}
							>
								<Icon w='24px' h='24px' as={TiDeleteOutline} color='red.500' />
							</Button>
							<Image borderRadius='8px' key={file.name} src={file.preview} />
						</Box>
					))}
				</Masonry>
			</ResponsiveMasonry>
		</Box>
	)
}
