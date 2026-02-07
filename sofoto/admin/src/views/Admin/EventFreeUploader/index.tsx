import { useEffect, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { TiDeleteOutline } from 'react-icons/ti'
import Masonry, { ResponsiveMasonry } from 'react-responsive-masonry'
import { useNavigate, useParams } from 'react-router-dom'

import { CustomSelect, SwitchField } from '@/components/atoms'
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
import exifr from 'exifr'
import { ExifParserFactory } from 'ts-exif-parser'

import CompletedModal from '../EventFastUploader/components/CompletedModal'
import ProgressModal from '../EventFastUploader/components/ProgressModal'

export default function EventFreeUploader() {
	const { id: eventId } = useParams()
	const {
		navigation,
		auth: { user },
	} = useAppSelector((state) => state)
	const _user = user!
	const navigate = useNavigate()

	const progressModal = useModal(ProgressModal)
	const completedModal = useModal(CompletedModal)

	interface TagOption {
		value: string
		label: string
	}

	const { data: eventInfo, isLoading } = eventService.show({
		id: Number(eventId),
	})

	const [files, setFiles] = useState<Array<PreviewModel.File>>([])
	const [selectedTagsToUpdate, setSelectedTagsToUpdate] = useState<
		Array<TagOption>
	>([])
	const [withWatermark, setWithWatermark] = useState<boolean>(false)
	const [withTags, setWithTags] = useState<boolean>(false)

	const { execute: freeUploadImage } = previewService.freeUploadImage()

	const { mainTypeTags, subTypeTags, genericTags, colorTags, userList } =
		useTags()

	const { generic, mainTypes, subTypes, color } = filtersService.listAllTags({
		mainTypeId: mainTypeTags?.selected?.value,
	})

	const dispatch = useAppDispatch()

	const { data: waterMarkData, isSuccess: isSuccessWaterMark } =
		watermarkRepository.useListWaterMarkQuery({
			teamId: _user.team.id,
		})

	const { usersList } = filtersService.listUsers({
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

			void progressModal.show()

			const images: Array<PreviewModel.File> = []

			const processingFns = acceptedFiles.map((file) => async () => {
				try {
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

					let finalFile: File = file

					if (withWatermark) {
						const watermarkHandler = new Watermark(file)

						finalFile = (await watermarkHandler.withImageAndText({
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
						})) as File
					} else {
						await new Promise((resolve) => {
							setTimeout(resolve, 100)
						})
					}

					const compressedFile = await imageCompression(finalFile, options)

					dispatch(
						uploadImageCreators.processed({
							step: 'preparing',
						})
					)

					const imageWithoutKeywords = {
						name: file.name,
						preview: URL.createObjectURL(compressedFile),
						code: imageCode,
						takenAt: Formatters.unixToDate(dateTimeOriginal, 1),
					}

					const imageWithKeywords = {
						...imageWithoutKeywords,
						tags: Array.isArray(iptc.Keywords)
							? iptc.Keywords
							: [iptc.Keywords],
					}

					const imageFile: PreviewModel.File = Object.assign(
						compressedFile,
						iptc.Keywords ? imageWithKeywords : imageWithoutKeywords
					)

					images.push(imageFile)

					dispatch(
						uploadImageCreators.init({
							step: 'uploading',
							total: images.length,
						})
					)

					const status = withWatermark ? 'completed_preview' : 'pending'

					if (mainTypeTags.selected) {
						const tags: Array<string> | undefined = []

						tags.push(mainTypeTags.selected?.label)
						if (subTypeTags?.selected) {
							tags.push(subTypeTags?.selected?.label)
						}
						if (colorTags?.selected) {
							if (Array.isArray(colorTags?.selected)) {
								colorTags?.selected.map(({ label }) => {
									return tags.push(label)
								})
							}
						}
						if (genericTags?.selected) {
							genericTags?.selected?.map(({ label }) => {
								return tags.push(label)
							})
						}

						await freeUploadImage({
							id: Number(eventId),
							file: imageFile,
							code: imageCode,
							takenAt: Formatters.unixToDate(dateTimeOriginal, 1),
							tags,
							tagsToUpdate: selectedTagsToUpdate.map((tag) => tag.value),
							status,
							ownerId: userList?.selected?.value,
							withTags,
						})
					} else {
						await freeUploadImage({
							id: Number(eventId),
							file: imageFile,
							code: imageCode,
							takenAt: Formatters.unixToDate(dateTimeOriginal, 1),
							tagsToUpdate: selectedTagsToUpdate.map((tag) => tag.value),
							status,
							ownerId: userList?.selected?.value,
							withTags,
						})
					}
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

			const BATCH_SIZE = 10

			for (let i = 0; i < processingFns.length; i += BATCH_SIZE) {
				const chunkFns = processingFns.slice(i, i + BATCH_SIZE)
				const chunk = chunkFns.map((fn) => fn())

				// eslint-disable-next-line no-await-in-loop
				await Promise.all(chunk)
			}
			void progressModal.hide()
			void completedModal.show({ step: 'uploading' })
		},
	})

	const inputBgColor = useColorModeValue('secondaryGray.200', 'navy.900')
	const inputBorderColor = useColorModeValue('navy.900', 'secondaryGray.200')
	const mainColor = useColorModeValue('secondaryGray.400', 'navy.800')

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

	const tagOptions = [
		{ value: 'all', label: 'Todas' },
		{ value: 'maintype', label: 'Primarias' },
		{ value: 'subtype', label: 'Secundarias' },
		{ value: 'generic', label: 'Genericas' },
		{ value: 'color', label: 'Cor' },
		{ value: 'none', label: 'Nenhuma' },
	]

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

			<Flex mb='32px' gap='36px' flexWrap='wrap' align='flex-end'>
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

				<FormControl maxW='max-content'>
					<FormLabel>Tags para atualizar</FormLabel>
					<CustomSelect
						value={selectedTagsToUpdate}
						onChange={(newValue) =>
							setSelectedTagsToUpdate(newValue as Array<TagOption>)
						}
						placeholder='Selecione uma ou mais tags'
						variant='filled'
						isMulti
						options={tagOptions}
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
									genericTags.dispatch(newValue as typeof genericTags.selected)
								}
								placeholder='Selecione uma ou mais tags'
								variant='filled'
								isMulti
								options={generic}
							/>
						</FormControl>
						<FormControl maxW='max-content'>
							<FormLabel>Cor</FormLabel>
							<CustomSelect
								value={colorTags.selected}
								onChange={(newValue) =>
									colorTags.dispatch(newValue as typeof colorTags.selected)
								}
								placeholder='Selecione uma cor'
								variant='filled'
								isMulti
								options={color}
							/>
						</FormControl>
					</>
				)}

				<FormControl maxW='max-content'>
					<FormLabel>Usuários</FormLabel>
					<CustomSelect
						value={userList.selected}
						onChange={(newValue) => {
							userList.dispatch(newValue as typeof userList.selected)
						}}
						placeholder='Selecione um usuário'
						variant='filled'
						options={usersList}
					/>
				</FormControl>

				<SwitchField
					id='watermark'
					label={`${withWatermark ? "Com marca d'água" : "Sem marca d'água"}`}
					isChecked={withWatermark}
					onChange={() => setWithWatermark(!withWatermark)}
				/>

				<SwitchField
					id='tags'
					label={`${withTags ? 'Com tags' : 'Sem tags'}`}
					isChecked={withTags}
					onChange={() => setWithTags(!withTags)}
				/>
			</Flex>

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
