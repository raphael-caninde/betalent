'use client'

import { useCallback, useEffect, useState } from 'react'

import InfiniteScroll from 'react-infinite-scroll-component'
import Select, { SelectOption } from '@/components/atoms/Select'
import { CardEvent } from './CardEvent'
import EventService from '@/services/eventService'
import { EventsModel } from '@/models'
import { useParams } from 'next/navigation'
import dayjs from 'dayjs'
import 'dayjs/locale/pt-br'
import { Input, LoadingAnimation } from '@/components/atoms'
import * as S from './styles'

import debounce from 'lodash.debounce'
import { timeStartAndEnd } from '@/helpers/timeFormater'

dayjs.locale('pt-br')

export default function Events() {
	const [page, setPage] = useState<number>(1)
	const [search, setSearch] = useState<string>('')
	const [searchDebounce, setSearchDebounce] = useState<string>('')
	const [eventList, setEventList] = useState<SelectOption[]>([
		{ item: 'value', value: '2' },
	])
	const [selectedEvent, setSelectedEvent] = useState<SelectOption>({
		item: '',
		value: '',
	})
	const [isLoading, setIsLoading] = useState<boolean>(true)
	const [eventsReponse, setEventsReponse] =
		useState<EventsModel.EventsResponse>()

	const { slug: team } = useParams()

	const handleEventChange = (value: SelectOption & string) => {
		setSelectedEvent(value)
	}

	const debouncedSave = useCallback(
		debounce((nextValue) => setSearchDebounce(nextValue), 1000),
		[]
	)

	const handleChangeSearch = (event: string) => {
		setSearch(event)
		debouncedSave(event)
	}

	const handleClearFilter = () => {
		setSearch('')
		debouncedSave('')
		setSelectedEvent({ item: '', value: '' })
	}

	const fetchData = async () => {
		if (eventsReponse && eventsReponse.meta.nextPageUrl) {
			setPage(() => page + 1)
			EventService.getAllEvents({
				team: team as string,
				page: page + 1,
				date: selectedEvent ? selectedEvent.value : undefined,
				search: searchDebounce ? searchDebounce : undefined,
			}).then(({ formattedEvents: response, meta }) => {
				setEventsReponse((prevEvents) => ({
					formattedEvents: [
						...(prevEvents?.formattedEvents || []),
						...response,
					],
					meta: meta,
				}))
				setIsLoading(false)
			})
		}
	}

	useEffect(() => {
		if (selectedEvent.item || searchDebounce || searchDebounce === '') {
			setPage(1)
			setEventsReponse(undefined)
			setIsLoading(true)
			EventService.getAllEvents({
				team: team as string,
				page: 1,
				date: selectedEvent ? selectedEvent.value : undefined,
				search: searchDebounce ? searchDebounce : undefined,
			}).then(({ formattedEvents: response, meta }) => {
				setEventsReponse((prevEvents) => ({
					formattedEvents: [
						...(prevEvents?.formattedEvents || []),
						...response,
					],
					meta: meta,
				}))
				setIsLoading(false)
			})
		}
	}, [selectedEvent, searchDebounce])

	useEffect(() => {
		const getAllTeams = async () => {
			try {
				const [events, eventData] = await Promise.all([
					EventService.getAllEvents({ team: team as string, page: 1 }),
					EventService.getEventsDate(team as string),
				])
				setEventsReponse(events)
				setEventList(
					eventData.map((date) => {
						return { item: date, value: date }
					})
				)
				setIsLoading(false)
			} catch {}
		}

		getAllTeams()
	}, [team])

	return (
		<>
			<S.StyledSection>
				<S.StyledContainer>
					<S.TitleEvent>Eventos</S.TitleEvent>
					<S.ContainerInputs>
						<S.StyleSelect>
							<Select
								options={eventList}
								onChange={handleEventChange}
								selected={selectedEvent}
								placeholder='Selecione a data  do evento'
							/>
						</S.StyleSelect>

						<S.StyleSearch>
							<Input
								searchInput={true}
								placeholder='Pesquisa por cidade, local, evento...'
								name='search'
								width='24'
								height='24'
								value={search}
								onChange={(e) => handleChangeSearch(e.target.value)}
							/>
						</S.StyleSearch>
					</S.ContainerInputs>

					<S.ContainerClearInput>
						<S.ButtonClear onClick={handleClearFilter}>
							Limpar filtros
						</S.ButtonClear>
					</S.ContainerClearInput>

					{isLoading && <LoadingAnimation />}

					{eventsReponse && eventsReponse.formattedEvents?.length > 0 && (
						<InfiniteScroll
							dataLength={eventsReponse?.formattedEvents?.length || 0}
							next={fetchData}
							hasMore={!!eventsReponse?.meta?.nextPageUrl}
							loader={
								<div>
									<LoadingAnimation />
								</div>
							}
						>
							<S.EventsContainer>
								{eventsReponse.formattedEvents.map(
									({
										eventId,
										title,
										occurredAt,
										slug,
										eventAddress,
										eventStart,
										eventEnd,
										bannerUrl,
										isPublished,
									}) => (
										<CardEvent
											key={eventId}
											city={eventAddress}
											name={title}
											statusName={isPublished ? 'LIBERADO' : 'EM BREVE'}
											date={dayjs(occurredAt).format('D [de] MMMM [de] YYYY')}
											dateInterval={
												eventStart && eventEnd
													? timeStartAndEnd(eventStart, eventEnd)
													: ''
											}
											link={`${team}/galeria?event=${slug}`}
											eventBannerUrl={bannerUrl ?? '/images/Event/default.jpg'}
										/>
									)
								)}
							</S.EventsContainer>
						</InfiniteScroll>
					)}
				</S.StyledContainer>
			</S.StyledSection>
		</>
	)
}
