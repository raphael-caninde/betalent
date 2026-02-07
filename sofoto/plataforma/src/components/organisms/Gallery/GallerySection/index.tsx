'use client'

/* eslint-disable no-shadow */
import {
	ChangeEvent,
	SetStateAction,
	useCallback,
	useEffect,
	useRef,
	useState,
} from 'react'

import { Icon, Input, LoadingAnimation, Select } from '@/components/atoms'

import * as S from './styles'
import DatePicker, { registerLocale } from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import FilterService from '@/services/filterService'
import EventService from '@/services/eventService'
import ImageService from '@/services/galleryService'
import { Image, ResponseImages } from '@/models/gallery.model'
import ptBR from 'date-fns/locale/pt-BR'
import { PREVIEW_URL } from '@/constants/appConfig'
import InfiniteScroll from 'react-infinite-scroll-component'
import { Tags } from '@/models/tags.model'
import { SelectOption } from '@/components/atoms/Select'
import { EventState } from '@/models/events.model'
import {
	useParams,
	usePathname,
	useRouter,
	useSearchParams,
} from 'next/navigation'
import { dateToString, dateToStringURL } from '@/helpers/dateToString'
import Masonry from 'react-masonry-css'
import ModalFilter from './ModalFilter'
import Breadcrumbs from '../Breadcrumbs'
import CardFilter from './CardFilter'
import { Locale, format, isEqual, parse } from 'date-fns'
import DateInput from '@/components/atoms/DateInput'
import { shouldShowStyleComponent } from './utils'
import MultiSelect from '@/components/atoms/MultiSelect'

type SelectValues = {
	mainType?: string
	genericType?: string
	subType?: string
}

type SingleImageProps = {
	id: number
	previewLink: string
	code: string
	owner: {
		name: string
		id: number
	}
	group: string | null
	takenAt: string
	tags: {
		id: number
		title: string
		type: string
	}[]
}

const breakpointColumnsObj = {
	default: 3,
	1100: 3,
	700: 2,
	500: 1,
}

registerLocale('pt-BR', ptBR as unknown as Locale)

export default function GallerySection() {
	const [tags, setTags] = useState<Tags | undefined>(undefined)
	const [isLoading, setIsLoading] = useState(true)
	const [eventsResponse, setEventsResponse] = useState<EventState | undefined>(
		undefined
	)

	const [eventList, setEventList] = useState<SelectOption[]>([])
	const cardFilter = useRef<HTMLDivElement>(null)
	const [paddingTop, setPaddingTop] = useState(110)
	const [imageViewChange, setImageViewChange] = useState<boolean>(false)
	const hasFetchedAfterViewChange = useRef(false)
	const [mainTypes, setMainTypes] = useState<SelectOption[]>([])
	const [genericTypes, setGenericTypes] = useState<SelectOption[]>([])
	const [subTypes, setSubTypes] = useState<SelectOption[]>([])
	const [selectedMainType, setSelectedMainType] = useState<SelectOption>({
		item: '',
		value: '',
	})
	const [locationList, setLocationList] = useState<SelectOption[]>([])
	const [selectedLocations, setSelectedLocations] = useState<string[]>([])

	const [selectedValues, setSelectedValues] = useState<SelectValues>({})

	const [tagsSelectedArray, setTagsSelectedArray] = useState<string[]>([])
	const [tagsFilterGenericArray, setTagsFilterGenericArray] = useState<
		string[]
	>([])
	const [initialHour, setInitialHour] = useState<string>()
	const [openModalFilter, setOpenModalFilter] = useState<boolean>(false)

	const params = useParams()

	const groupActions = params.slug || ''

	const router = useRouter()
	const pathname = usePathname()
	const searchParams = useSearchParams()!
	type QuerysName =
		| 'event'
		| 'mainType'
		| 'subType'
		| 'genericType'
		| 'cameras'
		| 'startTime'
	const createQueryString = useCallback(
		(name: QuerysName, value: string | null) => {
			const current = new URLSearchParams(searchParams?.toString())

			if (name === 'event') {
				current.delete('mainType')
				current.delete('subType')
				current.delete('genericType')
			}

			if (name === 'mainType') {
				current.delete('subType')
				current.delete('genericType')
			}

			if (name === 'subType') {
				current.delete('genericType')
			}

			if (name === 'cameras') {
				current.delete('genericType')
			}

			if (name === 'startTime') {
				current.delete('genericType')
			}

			if (!value) {
				current.delete(name)
			} else {
				current.set(name, value)
			}

			const search = current.toString()
			const query = search ? `?${search}` : ''
			router.push(`${pathname}${query}`)
		},
		[searchParams]
	)

	const handleMainTypeChange = (
		value: SelectOption & string,
		isModalChange?: boolean
	) => {
		if (value.value === selectedMainType.value) {
			setSelectedMainType({ item: '', value: '' })
			setSelectedSubType({ item: '', value: '' })
			setSelectedGenericType({
				item: '',
				value: '',
			})
			setSelectedValues({})
			createQueryString('mainType', null)
		} else {
			setSelectedMainType(value)
			setSelectedGenericType({
				item: '',
				value: '',
			})

			const selectedMainTypeObject = tags?.mainTypes.find(
				(mainType) => mainType.id.toString() === value.value
			)

			if (selectedMainTypeObject) {
				setSelectedSubType({
					item: '',
					value: '',
				})

				if (selectedMainTypeObject.subTypes.length === 0) {
					setSubTypes([])
				} else {
					const extractedSubTypes = selectedMainTypeObject.subTypes.map(
						({ id, title }: { id: number; title: string }) => ({
							item: title,
							value: id.toString(),
						})
					)

					setSubTypes(extractedSubTypes)
				}
			}
			setSelectedValues(() => ({
				mainType: value.value,
			}))
			if (!isModalChange) {
				createQueryString('mainType', String(value.item) || '')
			}
		}
	}

	const [selectedGenericType, setSelectedGenericType] = useState<SelectOption>({
		item: '',
		value: '',
	})

	const handleGenericTypeChange = (
		value: SelectOption & string,
		isModalChange?: boolean
	) => {
		if (value.value === selectedGenericType.value) {
			setSelectedGenericType({ item: '', value: '' })
			createQueryString('genericType', null)
			setSelectedValues((prevValues) => {
				const { genericType, ...updatedValues } = prevValues
				return {
					...updatedValues,
				}
			})
		} else {
			setSelectedGenericType(value)
			setSelectedValues((prevValues) => ({
				...prevValues,
				genericType: value.value,
			}))
			if (!isModalChange) {
				createQueryString('genericType', String(value.item) || '')
			}
		}
	}

	const [selectedSubType, setSelectedSubType] = useState<SelectOption>({
		item: '',
		value: '',
	})

	const handleSubTypeChange = (
		value: SelectOption & string,
		isModalChange?: boolean
	) => {
		if (value.value === selectedSubType.value) {
			setSelectedSubType({ item: '', value: '' })
			createQueryString('subType', null)
			setSelectedValues((prevValues) => {
				const { subType, genericType, ...updatedValues } = prevValues
				return {
					...updatedValues,
				}
			})
		} else {
			setSelectedSubType(value)
			setSelectedValues((prevValues) => {
				const { genericType, ...updatedValues } = prevValues
				return {
					...updatedValues,
					subType: value.value,
				}
			})
			if (!isModalChange) {
				createQueryString('subType', String(value.value) || '')
			}
		}
	}

	const [selectedEvent, setSelectedEvent] = useState<SelectOption>({
		item: '',
		value: '',
	})

	const handleEventChange = (value: SelectOption & string) => {
		setPage(1)
		setImages(undefined)
		const selectedEventToSlug = eventsResponse?.formattedEvents.find(
			(eventFullData) =>
				String(dateToString(eventFullData.occurredAt)) === String(value.value)
		)
		createQueryString('event', String(selectedEventToSlug?.slug) || '')
		setSelectedEvent(value)
		setSelectedValues({})
		setSelectedMainType({
			item: '',
			value: '',
		})
		setSelectedSubType({
			item: '',
			value: '',
		})
		setSelectedGenericType({
			item: '',
			value: '',
		})
		setSubTypes([])
	}

	const handleClearFilter = () => {
		setPage(1)
		setImages(undefined)

		const selectedEventToSlug = eventsResponse?.formattedEvents?.find(
			(eventFullData) =>
				String(dateToString(eventFullData.occurredAt)) ===
				String(selectedEvent.value)
		)

		const current = new URLSearchParams(searchParams.toString())

		current.set('event', selectedEventToSlug?.slug || '')
		current.delete('mainType')
		current.delete('subType')
		current.delete('genericType')
		current.delete('cameras')
		current.delete('startTime')

		const newQuery = current.toString()
		router.push(`${pathname}?${newQuery}`, undefined)

		setSelectedValues({})
		setSelectedMainType({ item: '', value: '' })
		setSelectedSubType({ item: '', value: '' })
		setSubTypes([])
		setSelectedGenericType({ item: '', value: '' })
		setInputValue('')
		setSelectedLocations([])
		setInitialHour('')
	}

	const [images, setImages] = useState<ResponseImages | undefined>(undefined)
	const [page, setPage] = useState(1)
	const [hasMore, setHasMore] = useState(true)

	function fetchData() {
		if (images && page < images?.meta.lastPage) {
			setPage(() => page + 1)
			ImageService.getImages({
				page: page + 1,
				tags: tagsSelectedArray,
				date: selectedEvent.item,
				slug: groupActions as string,
				cameras: selectedLocations,
				startTime: initialHour,
			}).then(({ response }) => {
				setImages((prevImages) => ({
					data: [...(prevImages?.data || []), ...response.data],
					meta: response.meta,
				}))

				if (page + 1 < response?.meta.lastPage) {
					setHasMore(true)
				} else {
					setHasMore(false)
				}
			})
		}
	}

	const [inputValue, setInputValue] = useState('')
	const [singleImage, setSingleImage] = useState<SingleImageProps>()

	const handleBlur = (event: React.FocusEvent<HTMLInputElement>) => {
		const { value } = event.target

		if (value.length !== 0) {
			ImageService.getSingleImageWithEvent(
				groupActions as string,
				1,
				selectedEvent.item,
				value
			).then((response) => {
				if (response.data.length > 0) {
					const firstImage: Image = response.data[0]
					setSingleImage(firstImage)
				}
			})
		}
	}

	const handleModalChange = () => {
		const currentParams = new URLSearchParams(searchParams.toString())

		const filterValues = {
			mainType:
				selectedMainType.item && selectedMainType.value
					? selectedMainType.item
					: null,
			subType:
				selectedSubType.item && selectedSubType.value
					? selectedSubType.value
					: null,
			genericType:
				selectedGenericType.item && selectedGenericType.value
					? selectedGenericType.item
					: null,
		}

		Object.entries(filterValues).forEach(([key, value]) => {
			if (value) {
				currentParams.set(key, value)
			} else {
				currentParams.delete(key)
			}
		})

		const newQueryString = currentParams.toString()
		router.push(`${pathname}?${newQueryString}`, undefined)

		setOpenModalFilter(false)
	}

	useEffect(() => {
		async function mainTypesTags() {
			const data = await FilterService.getFilters(groupActions as string)
			setTags(data)

			const extractedMainTypes = data.mainTypes.map(({ id, title }) => ({
				item: title,
				value: id.toString(),
			}))
			setMainTypes(extractedMainTypes)

			const mainTypeParam = searchParams.get('mainType')

			if (extractedMainTypes && mainTypeParam) {
				const selectedMainParam = extractedMainTypes.find(
					(item) => item.item === mainTypeParam
				)
				if (selectedMainParam) {
					handleMainTypeChange(selectedMainParam as SelectOption & string)

					const subList = data.mainTypes.find(
						(item) => item.title === mainTypeParam
					)?.subTypes
					const subTypeParam = searchParams.get('subType')
					if (subList) {
						const extractedSubTypes = subList.map(
							({ id, title }: { id: number; title: string }) => ({
								item: title,
								value: id.toString(),
							})
						)
						setSubTypes(extractedSubTypes)

						if (subTypeParam) {
							const selectedSubTypeParam = extractedSubTypes.find(
								(item) => item.value === subTypeParam
							)
							if (selectedSubTypeParam) {
								handleSubTypeChange(
									selectedSubTypeParam as SelectOption & string
								)
							}
						}
					}
				}
			}

			const camerasParam = searchParams.get('cameras')
			const startTimeParam = searchParams.get('startTime')

			if (camerasParam) {
				const ids = camerasParam.split(',')
				setSelectedLocations(ids)
			}

			if (startTimeParam) {
				setInitialHour(startTimeParam)
			}

			const extractedGenerics = data.generic.map(({ id, title }) => ({
				item: title,
				value: id.toString(),
			}))
			setGenericTypes(extractedGenerics)

			const genericParam = searchParams.get('genericType')

			if (extractedGenerics && genericParam) {
				const selectedGenericParam = extractedGenerics.find(
					(item) => item.item === genericParam
				)
				if (selectedGenericParam) {
					handleGenericTypeChange(selectedGenericParam as SelectOption & string)
				}
			}
		}

		async function loadingEvents() {
			const [events, eventData] = await Promise.all([
				EventService.getEvents(groupActions as string),
				EventService.getEventsDate(groupActions as string),
			])

			setEventsResponse(events)

			setEventList(
				eventData.map((date) => {
					return { item: date, value: date }
				})
			)

			const eventParam = searchParams.get('event')

			const findEventSlug = events.formattedEvents.find(
				(eventFullData) => eventFullData.slug === eventParam
			)

			if (eventData) {
				const selected = findEventSlug
					? {
							item: dateToString(findEventSlug.occurredAt),
							value: findEventSlug.occurredAt,
					  }
					: {
							item: eventData[0],
							value: eventData[0],
					  }

				setSelectedEvent(selected)

				if (!eventParam) {
					const defaultSlug = findEventSlug
						? findEventSlug.slug
						: events.formattedEvents.find(
								(e) =>
									String(dateToString(e.occurredAt)) === String(eventData[0])
						  )?.slug

					if (defaultSlug) {
						createQueryString('event', defaultSlug)
					}
				}
			}
		}

		mainTypesTags()
		loadingEvents()

		if (
			(window.innerWidth <= 800 || window.innerHeight <= 600) &&
			selectedMainType.value === '' &&
			inputValue === ''
		) {
			setOpenModalFilter(true)
		}
	}, [])

	useEffect(() => {
		const valuesArray = Object.values(selectedValues).map(String)
		setTagsSelectedArray(valuesArray)
		const { mainType, subType } = selectedValues
		const values: SelectValues = {}

		if (mainType !== undefined) {
			values.mainType = mainType
		}
		if (subType !== undefined) {
			values.subType = subType
		}
		const valuesArrayGenericFilter = Object.values(values).map(String)

		setTagsFilterGenericArray(valuesArrayGenericFilter)
	}, [selectedValues])

	useEffect(() => {
		const GetGenericTags = async () => {
			if (tagsFilterGenericArray.length > 0) {
				const data = await FilterService.getGenericFilters(
					groupActions as string,
					tagsFilterGenericArray,
					selectedEvent.item
				)
				const extractedFilteredGenerics = data.generic.map(({ id, title }) => ({
					item: title,
					value: id.toString(),
				}))
				setGenericTypes(extractedFilteredGenerics)
				if (data.generic.length === 0) {
					setSelectedGenericType({ item: '', value: '' })
				}
			}
		}

		GetGenericTags()
	}, [tagsFilterGenericArray, selectedEvent])

	useEffect(() => {
		setPage(1)
		setIsLoading(true)

		const timer = setTimeout(() => {
			if (selectedEvent?.item) {
				ImageService.getImages({
					page,
					tags: tagsSelectedArray,
					date: selectedEvent.item,
					slug: groupActions as string,
					cameras: selectedLocations,
					startTime: initialHour,
				}).then(({ response }) => {
					setIsLoading(false)
					setImages(response)
					if (page < response?.meta.lastPage) {
						setHasMore(true)
					} else {
						setHasMore(false)
					}
				})
			}
		}, 400)

		return () => clearTimeout(timer)
	}, [tagsSelectedArray, selectedEvent, selectedLocations, initialHour])

	useEffect(() => {
		async function getCameras() {
			if (!selectedEvent.item) {
				return
			}
			const parsedDate = parse(selectedEvent.item, 'dd/MM/yyyy', new Date())
			const formattedDate = format(parsedDate, 'yyyy-MM-dd')

			const camerasData = await FilterService.getCamerasFilters(
				groupActions as string,
				formattedDate
			)

			const cameras = camerasData.cameras.map(
				({ id, name }: { id: number; name: string }) => {
					return { value: id.toString(), item: name }
				}
			)

			setLocationList(cameras)
		}
		getCameras()
	}, [selectedEvent.item, groupActions])

	const clearFilter = useCallback(
		(filterName: string) => {
			const filterFunctionByType: Record<string, () => void> = {
				mainType: () => {
					setSelectedMainType({ item: '', value: '' })
					setSubTypes([])
					const newValues = { ...selectedValues }
					delete newValues.mainType
					setSelectedValues(newValues)
					createQueryString(filterName as QuerysName, null)
				},
				subType: () => {
					setSelectedSubType({ item: '', value: '' })
					const newValues = { ...selectedValues }
					delete newValues.subType
					setSelectedValues(newValues)
					createQueryString(filterName as QuerysName, null)
				},
				genericType: () => {
					const newValues = { ...selectedValues }
					delete newValues.genericType
					setSelectedValues(newValues)
					setSelectedGenericType({ item: '', value: '' })
					createQueryString(filterName as QuerysName, null)
				},
				code: () => {
					setInputValue('')
				},
			}

			return filterName && filterFunctionByType[filterName]()
		},
		[searchParams, pathname]
	)

	useEffect(() => {
		const handleResize = () => {
			if (cardFilter.current) {
				const currentHeight = cardFilter.current.offsetHeight

				if (currentHeight > 57) {
					setPaddingTop(145)
				} else {
					setPaddingTop(110)
				}
			}
		}

		const observer = new ResizeObserver(handleResize)
		if (cardFilter.current) {
			observer.observe(cardFilter.current)
		}
	}, [])

	const clearTypeModal = (type: string, item: SelectOption & string) => {
		const filterFunctionByType: Record<string, () => void> = {
			mainType: () => {
				handleMainTypeChange(item as SelectOption & string)
				setSubTypes([])
			},
			subType: () => {
				handleSubTypeChange(item as SelectOption & string)
			},
			genericType: () => {
				handleGenericTypeChange(item as SelectOption & string)
			},
		}
		return type && filterFunctionByType[type]()
	}

	const itemForImageModal = (item: string, type: string) => {
		const itemInLower = item.toLowerCase().replace(/\s/g, '')

		const images: Record<string, Record<string, string>> = {
			mainType: {
				yamaha: '/images/Gallery/Brands/yamaha.svg',
				honda: '/images/Gallery/Brands/honda.svg',
				bmw: '/images/Gallery/Brands/bmw.svg',
				suzuki: '/images/Gallery/Brands/suzuki.svg',
				triumph: '/images/Gallery/Brands/triumph.svg',
				kawasaki: '/images/Gallery/Brands/kawasaki.svg',
				ducati: '/images/Gallery/Brands/ducati.svg',
				outras: '/images/Gallery/Brands/outras.svg',
				royalenfield: '/images/Gallery/Brands/royalenfield.svg',
				harleydavidson: '/images/Gallery/Brands/harleydavidson.svg',
				ktm: '/images/Gallery/Brands/ktm.svg',
			},
			subType: {
				"cg's": '/images/Gallery/Brands/cgs.svg',
				naked: '/images/Gallery/Brands/naked.svg',
			},
			genericType: {
				naked: '/images/Gallery/Brands/naked.svg',
				scooter: '/images/Gallery/Brands/scooter.svg',
				trail: '/images/Gallery/Brands/trail.svg',
				carenada: '/images/Gallery/Brands/carenadas.svg',
				custom: '/images/Gallery/Brands/custom.svg',
				carros: '/images/Gallery/Brands/carros.svg',
				'cg-farolquadrado/redondo': '/images/Gallery/Brands/farol_quad_red.svg',
				'cg-farolnovo': '/images/Gallery/Brands/farol_novo.svg',
				street: '/images/Gallery/Brands/street.svg',
			},
		}

		return images[type] && images[type][itemInLower]
			? images[type][itemInLower]
			: '/images/Gallery/Brands/cilindrada.svg'
	}

	function insertLineBreaks(text: string): JSX.Element {
		return text.length > 6 ? (
			<>
				{text.split('/').map((item, index, arr) => (
					<>
						{item}
						{index < arr.length - 1 ? '/\u200B' : ''}
					</>
				))}
			</>
		) : (
			<>{text}</>
		)
	}

	const handleImageView = () => {
		setImageViewChange((prev) => {
			if (!prev && !hasFetchedAfterViewChange.current) {
				fetchData()
				hasFetchedAfterViewChange.current = true
			}
			breakpointColumnsObj[1100] = prev ? 1 : 3
			breakpointColumnsObj[700] = prev ? 1 : 3
			breakpointColumnsObj[500] = prev ? 1 : 3

			return !prev
		})
	}

	const [startDate, setStartDate] = useState<Date>()

	useEffect(() => {
		if (selectedEvent.item) {
			setStartDate(parse(selectedEvent.item, 'dd/MM/yyyy', new Date()))
		}
	}, [selectedEvent])

	const isDateAvailable = (date: Date) => {
		if (eventList) {
			const availableDates = eventList.map((dateString) =>
				parse(dateString.value, 'dd/MM/yyyy', new Date())
			)
			return availableDates.some((availableDate) =>
				isEqual(date, availableDate)
			)
		}
		return false
	}
	const getDayClassName = (date: Date) => {
		return isDateAvailable(date) ? 'available-day' : ''
	}
	const showStyleComponent = shouldShowStyleComponent(
		genericTypes,
		selectedMainType,
		subTypes,
		selectedSubType
	)

	const handleLocationChange = (values: SelectOption[]) => {
		const ids = values.map((v) => v.value)
		setSelectedLocations(ids)

		if (ids.length > 0) {
			createQueryString('cameras', ids.join(','))
		}
	}

	return (
		<>
			<S.StyledSection>
				<S.BreadCrumbContainer>
					<Breadcrumbs
						subType={selectedSubType.item}
						eventDate={selectedEvent.item}
					/>
				</S.BreadCrumbContainer>

				<S.WrapperInputPicker>
					<DatePicker
						selected={startDate}
						onChange={(date: Date) => {
							setStartDate(date)
							const formattedDate = format(date, 'dd/MM/yyyy')
							handleEventChange({
								item: formattedDate,
								value: formattedDate,
							} as SelectOption & string)
						}}
						filterDate={isDateAvailable}
						dayClassName={getDayClassName}
						customInput={<DateInput />}
						dateFormat='dd/MM/yyyy'
						locale='pt-BR'
					/>
				</S.WrapperInputPicker>

				<S.Band>
					<S.CardContainer>
						<CardFilter
							ref={cardFilter}
							imageView={imageViewChange}
							subType={selectedSubType.item}
							code={inputValue}
							clearFilter={clearFilter}
							onSearch={() => {
								setOpenModalFilter(true)
							}}
							onView={handleImageView}
						/>
					</S.CardContainer>
				</S.Band>

				<S.ContainerInputs>
					<S.WrapperInput>
						<Select
							options={eventList}
							onChange={handleEventChange}
							selected={selectedEvent}
							label='Evento'
							placeholder='Selecione um evento'
						/>
					</S.WrapperInput>
					<S.WrapperInput>
						<MultiSelect
							options={locationList}
							onChange={handleLocationChange}
							selected={
								selectedLocations
									.map((id) => locationList.find((loc) => loc.value === id))
									.filter(Boolean) as SelectOption[]
							}
							label='Câmera'
							placeholder='Selecione um local'
						/>
					</S.WrapperInput>
					<S.WrapperInput>
						<Select
							options={mainTypes}
							onChange={handleMainTypeChange}
							selected={selectedMainType}
							label='Marca'
							placeholder='Escolha uma marca'
						/>
					</S.WrapperInput>
					{subTypes.length > 0 ? (
						<S.WrapperInput>
							<Select
								options={subTypes}
								onChange={handleSubTypeChange}
								selected={selectedSubType}
								placeholder='Escolha uma opção'
								label='Cilindrada'
							/>
						</S.WrapperInput>
					) : null}

					<S.WrapperInput>
						<Select
							options={genericTypes}
							onChange={handleGenericTypeChange}
							selected={selectedGenericType}
							label='Estilo'
							placeholder='Escolha uma opção'
						/>
					</S.WrapperInput>

					<S.WrapperInput style={{ width: '10%' }}>
						<S.Label style={{ marginBottom: '16px' }}>Hora Inicial</S.Label>
						<Input
							type='time'
							value={initialHour}
							onChange={(e) => {
								setInitialHour(e.target.value)
								if (e.target.value) {
									createQueryString('startTime', e.target.value)
								}
							}}
						/>
					</S.WrapperInput>

					<S.WrapperInput>
						<S.InputSearch
							searchInput={true}
							placeholder='Busque pelo código'
							name='search'
							width='24'
							height='24'
							value={inputValue}
							onChange={(e: { target: { value: SetStateAction<string> } }) =>
								setInputValue(e.target.value)
							}
							onBlur={handleBlur}
						/>
					</S.WrapperInput>
				</S.ContainerInputs>
				<S.ContainerClearInput>
					<S.ButtonClear onClick={handleClearFilter}>
						Limpar filtros
					</S.ButtonClear>
				</S.ContainerClearInput>

				<S.StyledContainer paddingTop={paddingTop}>
					{isLoading ? (
						<LoadingAnimation />
					) : (
						<>
							{inputValue && singleImage ? (
								<S.GalleryImage
									href={`/${groupActions}/galeria/detalhes/${singleImage.id}`}
								>
									<S.Image src={`${PREVIEW_URL}${singleImage.previewLink}`} />

									<S.OverlayImage className='overlay'>
										<S.DetailLink
											href={`/${groupActions}/galeria/detalhes/${singleImage.id}`}
										>
											<S.DetailIcon name='money' width='32' height='32' />
										</S.DetailLink>
									</S.OverlayImage>
								</S.GalleryImage>
							) : (
								<>
									{images && images.data.length > 0 ? (
										<InfiniteScroll
											dataLength={images.data.length}
											next={fetchData}
											hasMore={hasMore}
											loader={
												<div>
													<LoadingAnimation />
												</div>
											}
											scrollThreshold={
												breakpointColumnsObj[500] === 3 ? 0.7 : 0.8
											}
										>
											<Masonry
												breakpointCols={breakpointColumnsObj}
												className='my-masonry-grid'
												columnClassName='my-masonry-grid_column'
											>
												{images?.data.map((image) => (
													<S.GalleryImage
														href={`/${groupActions}/galeria/detalhes/${image.id}`}
														key={image.id}
													>
														<S.Image
															src={`${PREVIEW_URL}${image.previewLink}`}
														/>

														{!imageViewChange && (
															<S.OverlayImage className='overlay'>
																<S.DetailLink
																	href={`/${groupActions}/galeria/detalhes/${image.id}`}
																>
																	<S.DetailIcon
																		name='money'
																		width='32'
																		height='32'
																	/>
																</S.DetailLink>
															</S.OverlayImage>
														)}
													</S.GalleryImage>
												))}
											</Masonry>
										</InfiniteScroll>
									) : (
										<S.StatusInfoBox>
											<S.GalleryEmpty
												name='gallery-icon'
												width='226'
												height='188'
											/>

											<S.Text small='true'>
												<span>Não há imagens disponíveis neste filtro :(</span>
											</S.Text>
											<S.Text small='true'>
												Selecione outros filtros para visualizar mais imagens.
											</S.Text>
										</S.StatusInfoBox>
									)}
								</>
							)}
						</>
					)}
				</S.StyledContainer>
				<S.SearchButton onClick={() => setOpenModalFilter(true)}>
					<S.SearchIcon name='search' />
				</S.SearchButton>
			</S.StyledSection>

			{
				<ModalFilter
					isClosing={!openModalFilter}
					onClear={handleClearFilter}
					onSearch={handleModalChange}
					isOpen={openModalFilter}
					onDismiss={() => setOpenModalFilter(false)}
				>
					<>
						<S.WrapperInputMobile>
							<S.InputSearchContainer>
								<DatePicker
									selected={startDate}
									onChange={(date: Date) => {
										setStartDate(date)
										const formattedDate = format(date, 'dd/MM/yyyy')
										handleEventChange({
											item: formattedDate,
											value: formattedDate,
										} as SelectOption & string)
									}}
									filterDate={isDateAvailable}
									dayClassName={getDayClassName}
									customInput={<DateInput isModal />}
									popperPlacement='bottom-start'
									dateFormat='dd/MM/yyyy'
									locale='pt-BR'
								/>
							</S.InputSearchContainer>
							<S.InputSearchContainer>
								<S.InputSearch
									isModal
									searchInput={true}
									placeholder='Digite o código'
									name='search'
									width='24'
									height='24'
									value={inputValue}
									onChange={(e: {
										target: { value: SetStateAction<string> }
									}) => setInputValue(e.target.value)}
									onBlur={handleBlur}
								/>
							</S.InputSearchContainer>

							<S.InputSearchContainer
								style={{ flexDirection: 'column', alignItems: 'start' }}
							>
								<S.Label>Hora Inicial</S.Label>
								<Input
									type='time'
									value={initialHour}
									onChange={(e) => setInitialHour(e.target.value)}
								/>
							</S.InputSearchContainer>
						</S.WrapperInputMobile>

						<S.FiltersContent>
							<S.FilterContainerModal>
								<S.Label>Marca</S.Label>

								<S.Brands>
									{mainTypes &&
										selectedMainType.item === '' &&
										selectedMainType.value === '' &&
										mainTypes.map((mainType) => {
											return (
												<S.CardIconContainer
													onClick={() =>
														handleMainTypeChange(
															mainType as SelectOption & string,
															true
														)
													}
												>
													<S.CardIcon
														src={itemForImageModal(mainType.item, 'mainType')}
														width={43}
														height={32}
														alt={mainType.item}
													/>
													<S.IconName>{mainType.item}</S.IconName>
												</S.CardIconContainer>
											)
										})}
								</S.Brands>
								{selectedMainType.item !== '' &&
									selectedMainType.value !== '' && (
										<S.Selected>
											<S.CardSelected>
												<S.CardFragment>
													<S.CardIcon
														src={itemForImageModal(
															selectedMainType.item,
															'mainType'
														)}
														width={43}
														height={29}
														alt={selectedMainType.item}
													/>
													<S.Label normal>{selectedMainType.item}</S.Label>
												</S.CardFragment>
												<S.CloseIcon
													name='close-overlay'
													onClick={() =>
														clearTypeModal(
															'mainType',
															selectedMainType as SelectOption & string
														)
													}
												/>
											</S.CardSelected>
											<S.LineContainer>
												<S.Line />
											</S.LineContainer>
										</S.Selected>
									)}
							</S.FilterContainerModal>

							<S.FilterContainerModal>
								<S.Label>Câmera</S.Label>

								<S.Brands>
									{locationList.map((location) => {
										const isSelected = selectedLocations.includes(
											location.value
										)

										return (
											<S.CardIconContainer
												key={location.value}
												isSelected={isSelected}
												onClick={() => {
													if (isSelected) {
														setSelectedLocations((prev) =>
															prev.filter((id) => id !== location.value)
														)
													} else {
														setSelectedLocations((prev) => [
															...prev,
															location.value,
														])
													}
												}}
											>
												<S.CardIcon
													src='/images/Gallery/camera.svg'
													width={43}
													height={29}
													alt={location.item}
												/>
												<S.IconName>{location.item}</S.IconName>
											</S.CardIconContainer>
										)
									})}
								</S.Brands>
							</S.FilterContainerModal>

							{subTypes && subTypes.length > 0 && (
								<S.FilterContainerModal>
									<S.Label>Cilindrada</S.Label>

									<S.Brands>
										{selectedSubType.item === '' &&
											selectedSubType.value === '' &&
											subTypes.map((subType) => {
												return (
													<S.CardIconContainer
														onClick={() =>
															handleSubTypeChange(
																subType as SelectOption & string,
																true
															)
														}
													>
														<S.CardIcon
															src={itemForImageModal(subType.item, 'subType')}
															width={43}
															height={32}
															alt={subType.item}
														/>
														<S.IconName>{subType.item}</S.IconName>
													</S.CardIconContainer>
												)
											})}
									</S.Brands>
									{selectedSubType.item !== '' &&
										selectedSubType.value !== '' && (
											<S.Selected>
												<S.CardSelected>
													<S.CardFragment>
														<S.CardIcon
															src={itemForImageModal(
																selectedSubType.item,
																'subType'
															)}
															width={43}
															height={29}
															alt={selectedSubType.item}
														/>
														<S.Label normal>{selectedSubType.item}</S.Label>
													</S.CardFragment>

													<S.CloseIcon
														name='close-overlay'
														onClick={() =>
															clearTypeModal(
																'subType',
																selectedSubType as SelectOption & string
															)
														}
													/>
												</S.CardSelected>
												<S.LineContainer>
													<S.Line />
												</S.LineContainer>
											</S.Selected>
										)}
								</S.FilterContainerModal>
							)}
							{showStyleComponent && (
								<S.FilterContainerModal>
									<S.Label>Estilo</S.Label>

									<S.Brands>
										{selectedGenericType.item === '' &&
											selectedGenericType.value === '' &&
											genericTypes.map((genericType) => {
												return (
													<S.CardIconContainer
														onClick={() =>
															handleGenericTypeChange(
																genericType as SelectOption & string,
																true
															)
														}
													>
														<S.CardIcon
															src={itemForImageModal(
																genericType.item,
																'genericType'
															)}
															width={43}
															height={32}
															alt={genericType.item}
														/>
														<S.IconName>
															{insertLineBreaks(genericType.item)}
														</S.IconName>
													</S.CardIconContainer>
												)
											})}
									</S.Brands>
									{selectedGenericType.item !== '' &&
										selectedGenericType.value !== '' && (
											<S.Selected>
												<S.CardSelected>
													<S.CardFragment>
														<S.CardIcon
															src={itemForImageModal(
																selectedGenericType.item,
																'genericType'
															)}
															width={43}
															height={29}
															alt={selectedGenericType.item}
														/>
														<S.Label normal>{selectedGenericType.item}</S.Label>
													</S.CardFragment>

													<S.CloseIcon
														name='close-overlay'
														onClick={() =>
															clearTypeModal(
																'genericType',
																selectedGenericType as SelectOption & string
															)
														}
													/>
												</S.CardSelected>
												<S.LineContainer>
													<S.Line />
												</S.LineContainer>
											</S.Selected>
										)}
								</S.FilterContainerModal>
							)}
						</S.FiltersContent>
					</>
				</ModalFilter>
			}
		</>
	)
}
