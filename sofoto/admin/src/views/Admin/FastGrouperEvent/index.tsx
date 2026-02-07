import React, {
	useCallback,
	useDeferredValue,
	useEffect,
	useMemo,
	useState,
	useTransition,
} from 'react'
import Masonry, { ResponsiveMasonry } from 'react-responsive-masonry'
import { useParams, useSearchParams } from 'react-router-dom'

import { CustomSelect, GalleryCard, SwitchField } from '@/components/atoms'
import { ItemsDivided } from '@/components/molecules'
import { Formatters } from '@/helpers'
import { useNavigationName, useTags } from '@/hooks'
import { PreviewModel } from '@/models'
import { PreviewImage } from '@/models/preview.model'
import { filtersRepository, previewRepository } from '@/repositories'
import {
	eventService,
	filtersService,
	imageGroupService,
	previewService,
} from '@/services'
import { groupCreators } from '@/store/ducks/group'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { Loading } from '@/views/Loading'
import { ArrowDownIcon, ArrowUpIcon, RepeatIcon } from '@chakra-ui/icons'
import {
	Box,
	Button,
	Center,
	Flex,
	FormLabel,
	Heading,
	IconButton,
	Input,
	InputGroup,
	Text,
} from '@chakra-ui/react'
import NiceModal from '@ebay/nice-modal-react'

import AddTags from '../Event/components/AddTags'
import ButtonFloating from '../Event/components/ButtonFloating'

export default function FastGrouperEvent() {
	const { id: eventId } = useParams()

	const dispatch = useAppDispatch()
	const {
		navigation,
		group: { items: groupedItems, resetPage, isAddTagsMode },
	} = useAppSelector((state) => state)
	const navigationName = useNavigationName()
	const [searchParams] = useSearchParams()

	const { execute: mountGroup } = imageGroupService.asyncMountGroup()

	const [page, setPage] = useState(1)
	const [totalGroupedItems, setTotalGroupedItems] = useState<number>(0)
	const deferredValue = useDeferredValue(page)
	const [, startTransition] = useTransition()
	const { mainTypeTags, subTypeTags, genericTags, colorTags } = useTags()
	const [ownerFilter, setOwnerFilter] = useState<Option<number>>()
	const [groupFilter, setGroupFilter] = useState<
		Option<PreviewModel.ListRequest['groupFilter']>
	>({ label: 'Sem grupo', value: 'withoutGroups' })
	const [showTopDownBtn, setShowTopDownBtn] = useState<boolean>(false)
	const [noTagsFilter, setNoTagsFilter] = useState<boolean>()
	const [initialHour, setInitialHour] = useState<string>()
	const [finalHour, setFinalHour] = useState<string>()
	const [images, setImages] = useState<Array<PreviewImage>>()
	const [groupedImages, setGroupedImages] = useState<Set<number>>(new Set())

	const tagsToFilter = genericTags?.selected?.map(({ value }) => value) || []

	const { data: eventInfo, isLoading } = eventService.show({
		id: Number(eventId),
	})

	const { generic, mainTypes, subTypes, color } = filtersService.listAllTags({
		mainTypeId: mainTypeTags?.selected?.value,
		eventId: Number(eventId),
	})

	if (mainTypeTags.selected) {
		tagsToFilter.push(mainTypeTags.selected.value)
	}

	if (subTypeTags.selected) {
		tagsToFilter.push(subTypeTags.selected.value)
	}

	if (colorTags.selected) {
		tagsToFilter.push(colorTags.selected.value)
	}

	const current = useMemo(
		() => new URLSearchParams(searchParams),
		[searchParams]
	)

	useEffect(() => {
		if (
			mainTypeTags?.selected?.value.toString() !==
			searchParams.get('mainTypesTag')!
		) {
			if (searchParams.get('mainTypesTag') === 'all') {
				searchParams.set(
					'mainTypesTag',
					mainTypeTags?.selected?.value.toString() || ''
				)
			}

			const mainTag = mainTypes.filter(
				({ value }: { value: number }) =>
					value === Number(searchParams.get('mainTypesTag')!)
			)[0]

			mainTypeTags.dispatch(mainTag as typeof mainTypeTags.selected)

			subTypeTags.reset()
		}

		if (
			subTypeTags?.selected?.value.toString() !==
			searchParams.get('subTypeTags')!
		) {
			if (searchParams.get('subTypesTags') === 'all') {
				searchParams.set(
					'subTypesTags',
					subTypeTags?.selected?.value.toString() || ''
				)
			}

			const subTag = subTypes?.filter(
				({ value }: { value: number }) =>
					value === Number(searchParams.get('subTypesTags')!)
			)[0]

			subTypeTags.dispatch(subTag as typeof subTypeTags.selected)
		}
		let generics = searchParams.get('genericsTags')

		if (searchParams.get('genericsTags') === 'all') {
			generics =
				genericTags?.selected?.map((_generic) => _generic.value).join(',') || ''

			searchParams.set('genericsTags', generics)
		}

		if (generics) {
			const genericsArray = generics
				.split(',')
				.map((genericTag) => {
					const _genericTag = generic.filter(
						({ value }: { value: number }) => value === Number(genericTag)
					)[0]

					return _genericTag
				})
				.filter((genericTag) => genericTag)

			genericTags.dispatch(genericsArray as typeof genericTags.selected)
		}
	}, [
		searchParams,
		mainTypeTags,
		mainTypes,
		subTypeTags,
		subTypes,
		generic,
		genericTags,
		current,
	])

	const {
		data: imagesList,
		meta: imageListMeta,
		isLoading: isLoadingImage,
	} = previewService.list({
		id: Number(eventId),
		tags: tagsToFilter,
		page: deferredValue,
		groupFilter: groupFilter.value,
		perPage: 150,
		ownerFilter: Number(ownerFilter?.value),
		noTagsFilter,
		initialHour,
		finalHour,
	})

	const owners = filtersService.listOwners({
		eventId: Number(eventId),
	})

	useEffect(() => {
		if (imagesList) {
			setImages(imagesList)
		}
	}, [imagesList])

	useEffect(() => {
		startTransition(() => {
			dispatch(filtersRepository.util.invalidateTags(['ownerFilter']))
			if (resetPage) {
				dispatch(groupCreators.setResetPage(false))
				if (deferredValue === 1) {
					dispatch(previewRepository.util.invalidateTags(['List']))
				}
				setPage(1)
			}
		})
	}, [dispatch, deferredValue, resetPage])

	useEffect(() => {
		window.addEventListener('scroll', () => {
			if (window.scrollY > 200) {
				setShowTopDownBtn(true)
			} else {
				setShowTopDownBtn(false)
			}
		})
	}, [])

	const handleComplete = useCallback(async () => {
		if (isAddTagsMode) {
			await NiceModal.show(AddTags)

			return
		}

		await mountGroup({ images: groupedItems, eventId: Number(eventId) })

		setGroupedImages((prevGroupedImages) => {
			const newGroupedImages = new Set(prevGroupedImages)

			groupedItems.forEach((id) => newGroupedImages.add(id))

			return newGroupedImages
		})

		setImages((prevImages) =>
			prevImages?.filter((image) => !groupedItems.includes(image.id))
		)

		setTotalGroupedItems(
			(prevTotalGroupedItems) => prevTotalGroupedItems + groupedItems.length
		)

		dispatch(previewRepository.util.invalidateTags(['List']))

		dispatch(groupCreators.reset())
	}, [dispatch, eventId, groupedItems, isAddTagsMode, mountGroup])

	useEffect(() => {
		setImages((prevImages) =>
			prevImages?.filter((image) => !groupedImages.has(image.id))
		)
	}, [groupedImages])

	useEffect(() => {
		// eslint-disable-next-line consistent-return
		const handleEvent = (event: KeyboardEvent) => {
			if (event.key === 'Enter') {
				return void handleComplete()
			}
			if (event.key === 'Escape') {
				return dispatch(groupCreators.reset())
			}
		}

		document.addEventListener('keydown', handleEvent)

		return () => {
			document.removeEventListener('keydown', handleEvent)
		}
	}, [handleComplete, dispatch])

	useEffect(() => {
		if (totalGroupedItems >= 50) {
			dispatch(previewRepository.util.invalidateTags(['List']))
			setPage(1)
			setTotalGroupedItems(0)
		}
	}, [totalGroupedItems, dispatch])

	if (navigation.loading || !eventInfo || isLoading) {
		return <Loading minH='calc(100vh - 130px)' />
	}

	return (
		<>
			<Box pt={{ base: '130px', md: '80px', xl: '80px' }}>
				<Center>
					<Heading>{navigationName}</Heading>
				</Center>

				<Center mt='2'>
					{eventInfo.bannerUrl && (
						<img
							src={eventInfo.bannerUrl}
							alt='horizontal'
							style={{
								width: '100%',
								maxWidth: '295px',
								maxHeight: '207px',
							}}
						/>
					)}
				</Center>

				<ItemsDivided
					items={[
						{ title: `${eventInfo.uploads}`, subtitle: 'Imagens' },
						{
							title: Formatters.date(eventInfo.occurredAt, 1),
							subtitle: 'Data',
						},
						{
							title: `${imageListMeta?.total}`,
							subtitle: 'Imagens filtradas',
						},
					]}
				/>
				<Flex justifyContent='center' mt='10' />
				<Box mt='10'>
					<Flex mb='8' gap='16px' flexWrap='wrap'>
						<CustomSelect
							placeholder='Selecione um tipo'
							variant='filled'
							value={mainTypeTags.selected}
							onChange={(newValue) => {
								setPage(1)
								mainTypeTags.dispatch(newValue as typeof mainTypeTags.selected)
								searchParams.set('mainTypesTag', 'all')
								subTypeTags.reset()
							}}
							isClearable
							options={mainTypes}
						/>

						{mainTypeTags.selected && subTypes && (
							<CustomSelect
								placeholder='Selecione um subtipo'
								variant='filled'
								value={subTypeTags.selected}
								onChange={(newValue) => {
									setPage(1)
									subTypeTags.dispatch(newValue as typeof subTypeTags.selected)
									searchParams.set('subTypesTags', 'all')
								}}
								isClearable
								options={subTypes}
							/>
						)}

						<CustomSelect
							placeholder='Selecione uma ou mais tags'
							variant='filled'
							isMulti
							value={genericTags.selected}
							onChange={(newValue) => {
								setPage(1)
								searchParams.set('genericsTags', 'all')
								genericTags.dispatch(newValue as typeof genericTags.selected)
							}}
							isClearable
							options={generic}
						/>

						<CustomSelect
							placeholder='Selecione uma ou mais cores'
							variant='filled'
							value={colorTags.selected}
							onChange={(newValue) => {
								setPage(1)
								colorTags.dispatch(newValue as typeof colorTags.selected)
								searchParams.set('color', 'all')
							}}
							isClearable
							options={color}
						/>

						<CustomSelect
							placeholder='Filtrar por disponibilidade de grupo'
							variant='filled'
							value={groupFilter}
							onChange={(newValue) => {
								setPage(1)
								setGroupFilter(newValue as typeof groupFilter)
							}}
							options={[
								{ label: 'Todos', value: 'all' },
								{ label: 'Com grupo', value: 'withGroups' },
								{ label: 'Sem grupo', value: 'withoutGroups' },
							]}
						/>

						<CustomSelect
							placeholder='Filtrar por criador'
							variant='filled'
							value={ownerFilter}
							onChange={(newValue) => {
								setPage(1)
								setOwnerFilter(newValue as Option<number>)
							}}
							isClearable
							options={owners?.map((owner) => ({
								label: owner.name,
								value: owner.id,
							}))}
						/>

						<SwitchField
							id='inverse'
							label='Sem tags'
							isChecked={noTagsFilter}
							onChange={() => setNoTagsFilter(!noTagsFilter)}
						/>
						<Flex
							width='100%'
							flexWrap='wrap'
							gap='16px'
							ml={{ '2xl': 'auto' }}
						>
							<InputGroup
								style={{
									display: 'flex',
									flexDirection: 'column',
									justifyContent: 'center',
									textAlign: 'center',
									width: '150px',
								}}
							>
								<FormLabel>
									<Text>Hora inicial</Text>
								</FormLabel>
								<Input
									type='time'
									placeholder='nome, código'
									variant='filled'
									onChange={(e) => setInitialHour(e.target.value)}
									width={{ base: '100%', md: 'max-content' }}
								/>
							</InputGroup>
							<InputGroup
								style={{
									display: 'flex',
									flexDirection: 'column',
									justifyContent: 'center',
									textAlign: 'center',
									width: '150px',
								}}
							>
								<FormLabel>
									<Text>Hora final</Text>
								</FormLabel>
								<Input
									type='time'
									placeholder='nome, código'
									onChange={(e) => setFinalHour(e.target.value)}
									variant='filled'
									width={{ base: '100%', md: 'max-content' }}
								/>
							</InputGroup>
						</Flex>
						<Flex
							width='100%'
							flexWrap='wrap'
							gap='16px'
							ml={{ '2xl': 'auto' }}
						>
							<Button
								variant='brand'
								justifySelf='center'
								width={{ base: '100%', md: 'max-content' }}
								onClick={() => {
									dispatch(previewRepository.util.invalidateTags(['List']))
									setPage(1)
								}}
								leftIcon={<RepeatIcon />}
							>
								Atualizar listagem
							</Button>
						</Flex>
					</Flex>

					{isLoadingImage && (
						<>
							<Loading minH='calc(100vh - 130px)' />
						</>
					)}

					{images && images.length > 0 && !isLoadingImage ? (
						<ResponsiveMasonry
							columnsCountBreakPoints={{ 350: 1, 750: 2, 900: 3, 1500: 4 }}
						>
							<Masonry gutter='16px'>
								{(images || []).map(
									({ id, code, owner: { name }, tags, previewLink, group }) => (
										<React.Fragment key={`gallery-card-${id}`}>
											<GalleryCard
												fastGroup
												id={id}
												name={code}
												author={`Por ${name}`}
												tags={tags}
												image={Formatters.imageLink('preview', previewLink)}
												group={group}
											/>
										</React.Fragment>
									)
								)}
							</Masonry>
						</ResponsiveMasonry>
					) : (
						<Text fontWeight='bold'>
							Este evento ainda não possui imagens cadastradas
						</Text>
					)}
				</Box>
			</Box>

			{groupedItems.length > 0 && (
				<ButtonFloating
					complementaryText={
						isAddTagsMode ? 'para adicionar tags' : 'para agrupar'
					}
					onComplete={handleComplete}
				/>
			)}
			{showTopDownBtn && (
				<Flex
					position='fixed'
					bottom='0'
					right='0px'
					px='18px'
					py='10px'
					flexDirection='column'
					borderRadius='32px'
					alignItems='center'
					gap='8px'
				>
					<IconButton
						aria-label='arrow-up'
						variant='brand'
						icon={<ArrowUpIcon />}
						onClick={() => {
							window.scrollTo({ top: 0, behavior: 'smooth' })
						}}
					/>
					<IconButton
						aria-label='arrow-down'
						variant='brand'
						icon={<ArrowDownIcon />}
						onClick={() => {
							window.scrollTo({
								top: document.documentElement.scrollHeight,
								behavior: 'smooth',
							})
						}}
					/>
				</Flex>
			)}
		</>
	)
}
