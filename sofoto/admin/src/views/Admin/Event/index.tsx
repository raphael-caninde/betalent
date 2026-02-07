import React, {
	useDeferredValue,
	useEffect,
	useMemo,
	useState,
	useTransition,
} from 'react'
import Masonry, { ResponsiveMasonry } from 'react-responsive-masonry'
import { Link, useParams, useSearchParams } from 'react-router-dom'

import { CustomSelect, GalleryCard, SwitchField } from '@/components/atoms'
import { ItemsDivided } from '@/components/molecules'
import { Modal } from '@/components/organisms'
import { Formatters } from '@/helpers'
import { useNavigationName, useTags } from '@/hooks'
import { PreviewModel } from '@/models'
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
import {
	AddIcon,
	ArrowDownIcon,
	ArrowUpIcon,
	CheckIcon,
	CloseIcon,
	DeleteIcon,
	EditIcon,
	RepeatIcon,
} from '@chakra-ui/icons'
import {
	Box,
	Button,
	Center,
	Checkbox,
	Flex,
	FormLabel,
	Heading,
	IconButton,
	Input,
	InputGroup,
	RangeSlider,
	RangeSliderFilledTrack,
	RangeSliderMark,
	RangeSliderThumb,
	RangeSliderTrack,
	Text,
} from '@chakra-ui/react'
import NiceModal from '@ebay/nice-modal-react'

import AddTags from './components/AddTags'
import AutoGrouperModal from './components/AutoGrouperModal'
import ButtonFloating from './components/ButtonFloating'
import EditEvent from './components/EditEvent'

export default function Event() {
	const { id: eventId } = useParams()

	const dispatch = useAppDispatch()
	const {
		auth: { user },
		navigation,
		group: { items: groupedItems, resetPage, isAddTagsMode, isDeleteMode },
	} = useAppSelector((state) => state)
	const navigationName = useNavigationName()
	const [searchParams] = useSearchParams()
	const _user = user!

	const { execute: deleteEvent } = eventService.delete({
		id: Number(eventId),
	})

	const { execute: mountGroup } = imageGroupService.mount()

	const [page, setPage] = useState(1)

	const deferredValue = useDeferredValue(page)
	const [, startTransition] = useTransition()
	const { mainTypeTags, subTypeTags, genericTags, colorTags } = useTags()
	const [ownerFilter, setOwnerFilter] = useState<Option<number> | null>(null)
	const [groupFilter, setGroupFilter] = useState<Option<
		PreviewModel.ListRequest['groupFilter']
	> | null>(null)
	const [showTopDownBtn, setShowTopDownBtn] = useState<boolean>(false)
	const [noTagsFilter, setNoTagsFilter] = useState<boolean>()
	const [initialHour, setInitialHour] = useState<string>()
	const [finalHour, setFinalHour] = useState<string>()
	const tagsToFilter = genericTags?.selected?.map(({ value }) => value) || []
	const [minConfidence, setMinConfidence] = useState<number>(0)
	const [maxConfidence, setMaxConfidence] = useState<number>(0)
	const [withWatermark, setWithWatermark] = useState<Option<
		PreviewModel.ListRequest['status']
	> | null>(null)

	const { data: eventInfo, isLoading } = eventService.show({
		id: Number(eventId),
	})

	const { data } = eventService.list({
		team: eventInfo?.teamId,
	})

	const { execute: publishEvent } = eventService.publish()

	const { execute: removeCacheEvent } = eventService.removeCache()

	const { generic, mainTypes, subTypes, color } = filtersService.listAllTags({
		mainTypeId: mainTypeTags?.selected?.value,
		eventId: Number(eventId),
	})

	const { execute: removeMany } = previewService.removeMany()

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
		perPage: 300,
		groupFilter: groupFilter?.value,
		ownerFilter: Number(ownerFilter?.value),
		finalHour,
		initialHour,
		noTagsFilter,
		minConfidence,
		maxConfidence,
		status: withWatermark?.value,
	})

	const owners = filtersService.listOwners({
		eventId: Number(eventId),
	})

	const handleButtonFloating = () => {
		if (isDeleteMode) {
			void NiceModal.show(Modal.Confirm, {
				title: `Deseja remover as ${groupedItems.length} imagens selecionadas?`,
				message: 'As imagens não poderão ser recuperadas após a remoção.',
				buttonLabel: 'Remover',
				onConfirm: () => {
					void removeMany({
						id: Number(eventId),
						imagesIds: groupedItems,
					})
				},
			})

			return
		}

		if (isAddTagsMode) {
			void NiceModal.show(AddTags)

			return
		}

		void mountGroup({
			images: groupedItems,
			eventId: Number(eventId),
		})
	}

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

	const handleClearFilters = () => {
		mainTypeTags.reset()
		subTypeTags.reset()
		genericTags.reset()
		colorTags.reset()

		setGroupFilter(null)
		setOwnerFilter(null)
		setWithWatermark(null)
		setNoTagsFilter(false)
		setInitialHour('')
		setFinalHour('')
		setMinConfidence(0)
		setMaxConfidence(0)
		setPage(1)

		searchParams.delete('mainTypesTag')
		searchParams.delete('subTypesTags')
		searchParams.delete('genericsTags')
		searchParams.delete('color')
	}

	if (navigation.loading || !eventInfo || isLoading) {
		return <Loading minH='calc(100vh - 130px)' />
	}

	const allImageIds = imagesList?.map((img) => img.id) || []
	const allSelected = groupedItems.length === allImageIds.length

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
							subtitle: `Imagens filtradas`,
						},
					]}
				/>

				<Center mt='2'>
					<Button as={Link} to='relatorio'>
						Ver relatório
					</Button>
				</Center>

				<Flex justifyContent='center' mt='10' />
				<Box mt='10'>
					<Flex mb='8' gap='16px' flexWrap='wrap'>
						<CustomSelect
							placeholder='Selecione um tipo'
							variant='filled'
							value={mainTypeTags.selected ?? null}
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
								value={subTypeTags.selected ?? null}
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
							value={genericTags.selected ?? []}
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
							value={colorTags.selected ?? null}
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
								setOwnerFilter((newValue as Option<number>) || null)
							}}
							isClearable
							options={owners?.map((owner) => ({
								label: owner.name,
								value: owner.id,
							}))}
						/>

						<CustomSelect
							placeholder="Filtrar por marca d'água"
							variant='filled'
							value={withWatermark}
							onChange={(newValue) => {
								setPage(1)
								setWithWatermark(
									newValue as Option<PreviewModel.ListRequest['status']> | null
								)
							}}
							isClearable
							options={[
								{ label: "Com marca d'água", value: 'completed_preview' },
								{ label: "Sem marca d'água", value: 'completed_raw' },
							]}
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
									value={initialHour}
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
									value={finalHour}
									onChange={(e) => setFinalHour(e.target.value)}
									variant='filled'
									width={{ base: '100%', md: 'max-content' }}
								/>
							</InputGroup>

							<InputGroup
								style={{
									display: 'flex',
									flexDirection: 'column',
									gap: '15px',
									textAlign: 'center',
									width: '150px',
								}}
							>
								<FormLabel>
									<Text>Nível de Confiança</Text>
								</FormLabel>
								<RangeSlider
									value={[minConfidence, maxConfidence]}
									min={0}
									max={1}
									step={0.01}
									w='200px'
									onChange={(val) => {
										setMinConfidence(val[0])
										setMaxConfidence(val[1])
									}}
								>
									<RangeSliderTrack>
										<RangeSliderFilledTrack />
									</RangeSliderTrack>

									<RangeSliderThumb index={0}>
										<RangeSliderMark
											value={minConfidence}
											mt='-10'
											ml='-3'
											fontSize='sm'
										>
											{`${Math.round(minConfidence * 100)}%`}
										</RangeSliderMark>
									</RangeSliderThumb>

									<RangeSliderThumb index={1}>
										<RangeSliderMark
											value={maxConfidence}
											mt='-10'
											ml='-3'
											fontSize='sm'
										>
											{`${Math.round(maxConfidence * 100)}%`}
										</RangeSliderMark>
									</RangeSliderThumb>
								</RangeSlider>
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
								onClick={() =>
									NiceModal.show(Modal.Confirm, {
										title: !eventInfo.isPublished
											? 'Deseja publicar este evento?'
											: 'Deseja despublicar este evento?',
										message: !eventInfo.isPublished
											? 'O evento e suas imagens serão publicadas no site.'
											: 'O evento e suas imagens serão despublicadas do site.',
										buttonLabel: 'Publicar',
										variant: 'brand',
										onConfirm: () =>
											publishEvent({
												id: Number(eventId),
												isPublished: !eventInfo!.isPublished,
											}),
									})
								}
								leftIcon={
									!eventInfo.isPublished ? <CheckIcon /> : <CloseIcon />
								}
							>
								{!eventInfo.isPublished
									? 'Publicar Evento'
									: 'Despublicar Evento'}
							</Button>

							<Button
								as={Link}
								to='upload'
								variant='solid'
								width={{ base: '100%', md: 'max-content' }}
								leftIcon={<AddIcon />}
							>
								Adicionar Imagens
							</Button>
							<Button
								as={Link}
								to='fast-uploader'
								variant='solid'
								width={{ base: '100%', md: 'max-content' }}
								leftIcon={<AddIcon />}
							>
								Fast uploader
							</Button>
							<Button
								as={Link}
								to='free-uploader'
								variant='solid'
								width={{ base: '100%', md: 'max-content' }}
								leftIcon={<AddIcon />}
							>
								Free Uploader
							</Button>
							{_user.role !== 'photographer' && (
								<>
									<Button
										leftIcon={<EditIcon />}
										width={{ base: '100%', md: 'max-content' }}
										onClick={() =>
											NiceModal.show(EditEvent, {
												eventId: Number(eventId),
												eventInfo,
												events: data!,
											})
										}
									>
										Editar Evento
									</Button>
									<Button
										leftIcon={<DeleteIcon color='red.500' />}
										width={{ base: '100%', md: 'max-content' }}
										onClick={() =>
											NiceModal.show(Modal.ConfirmWInput, {
												title: 'Deseja excluir esse evento?',
												confirmText: eventInfo.slug,
												message:
													'Essa ação não pode ser desfeita. Todas as imagens relacionadas a esse evento serão excluídas.',
												buttonLabel: 'Excluir',
												onConfirm: () => deleteEvent(),
											})
										}
									>
										<Text color='red.500'>Remover Evento</Text>
									</Button>
								</>
							)}

							<Button
								variant='brand'
								onClick={() =>
									NiceModal.show(AutoGrouperModal, {
										eventId: Number(eventId),
									})
								}
							>
								AutoGrouper
							</Button>

							<Button onClick={handleClearFilters}>
								<Text color='red.500'>Limpar Filtros</Text>
							</Button>

							{isDeleteMode && (
								<Checkbox
									isChecked={allSelected}
									onChange={(e) => {
										if (e.target.checked) {
											dispatch(groupCreators.selectAll(allImageIds))
										} else {
											dispatch(groupCreators.deselectAll())
											dispatch(groupCreators.reset())
										}
									}}
								>
									Selecionar todas as imagens
								</Checkbox>
							)}
							<Button
								variant='brand'
								justifySelf='center'
								width={{ base: '100%', md: 'max-content' }}
								onClick={() =>
									NiceModal.show(Modal.Confirm, {
										title:
											'Deseja remover o cache de todas as imagens deste evento?',
										message:
											'O cache de todas as imagens do evento serão removidos.',
										buttonLabel: 'Remover Cache',
										variant: 'brand',
										onConfirm: () =>
											removeCacheEvent({
												id: Number(eventId),
											}),
									})
								}
								leftIcon={<RepeatIcon />}
							>
								Remover Cache
							</Button>
						</Flex>
					</Flex>

					{isLoadingImage && (
						<>
							<Loading minH='calc(100vh - 130px)' />
						</>
					)}

					{imagesList && imagesList.length > 0 && !isLoadingImage ? (
						<ResponsiveMasonry
							columnsCountBreakPoints={{ 350: 1, 750: 2, 900: 3, 1500: 4 }}
						>
							<Masonry gutter='16px'>
								{(imagesList || []).map(
									({
										id,
										code,
										owner: { name },
										tags,
										previewLink,
										group,
										aiTags,
										confidence,
									}) => (
										<React.Fragment key={`gallery-card-${id}`}>
											<GalleryCard
												id={id}
												name={code}
												author={`Por ${name}`}
												tags={tags}
												image={Formatters.imageLink('preview', previewLink)}
												group={group}
												confidence={confidence}
												aiTags={aiTags}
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
					complementaryText={(() => {
						if (isDeleteMode) return 'para deletar'
						if (isAddTagsMode) return 'para adicionar tags'

						return 'para agrupar'
					})()}
					onComplete={handleButtonFloating}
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
