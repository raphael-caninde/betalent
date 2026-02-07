import 'react-big-calendar/lib/css/react-big-calendar.css'

import { useEffect, useMemo, useState } from 'react'
import {
	Calendar,
	Formats,
	dayjsLocalizer,
	stringOrDate,
} from 'react-big-calendar'
import { useNavigate } from 'react-router-dom'

import { CustomSelect } from '@/components/atoms'
import { Formatters } from '@/helpers'
import { teamRepository } from '@/repositories'
import { eventService } from '@/services'
import { navigationCreators } from '@/store/ducks/navigation'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { AddIcon } from '@chakra-ui/icons'
import { Box, Button, Flex } from '@chakra-ui/react'
import NiceModal from '@ebay/nice-modal-react'
import dayjs from 'dayjs'

import CreateEvent from '../Event/components/CreateEvent'

const messages = {
	date: 'Data',
	time: 'Hora',
	event: 'Evento',
	allDay: 'O dia inteiro',
	week: 'Semana',
	work_week: 'Dias úteis',
	day: 'Dia',
	month: 'Mês',
	previous: 'Voltar',
	next: 'Próximo',
	yesterday: 'Ontem',
	tomorrow: 'Amanhã',
	today: 'Hoje',
	agenda: 'Agenda',
	addNewEvent: 'Adicionar evento',
	noEventsInRange: 'Não há eventos para esta data.',

	showMore: (total: number) => `+ Mais ${total}`,
}

const localizer = dayjsLocalizer(dayjs)

export default function Events() {
	const [team, setTeam] = useState<Option<string | number>>({
		value: 2,
		label: 'Eunagarupa',
	})
	const {
		auth: { user },
	} = useAppSelector((state) => state)

	const _user = user!

	const { data } = eventService.list({
		team:
			_user.role === 'master'
				? Number(team?.value) || _user.team.id
				: undefined,
	})
	const [teamListOptions, setTeamListOptions] =
		useState<Array<{ label: string; value: string | number }>>()

	const [getTeamList, { data: dataTeams, isSuccess: isSuccessTeams }] =
		teamRepository.useGetTeamsListMutation()

	const dispatch = useAppDispatch()
	const navigate = useNavigate()

	const [currentDate, setCurrentDate] = useState<stringOrDate>(new Date())

	const formats = useMemo(() => {
		const formatted: Formats = {
			monthHeaderFormat: (date) =>
				Formatters.capitalize(
					dayjs(date).locale('pt-br').format(`MMMM [de] YYYY`),
					false
				),
			weekdayFormat: (date) =>
				Formatters.capitalize(dayjs(date).locale('pt-br').format('ddd')),
		}

		return formatted
	}, [])

	useEffect(() => {
		const getTeams = async () => {
			if (_user.role === 'master') {
				try {
					await getTeamList({ page: 1, perPage: '1000' })
				} catch {
					/* empty */
				}
			}
		}

		void getTeams()
	}, [_user, getTeamList])

	useEffect(() => {
		setTeamListOptions(
			dataTeams?.data.map((item) => {
				return { value: item.id, label: item.name }
			})
		)
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isSuccessTeams])

	return (
		<Box pt={{ base: '130px', md: '80px', xl: '80px' }}>
			{_user.role !== 'photographer' && (
				<Flex direction='column' gap='12px'>
					<Button
						variant='brand'
						size='md'
						ml='auto'
						mb={4}
						onClick={() => NiceModal.show(CreateEvent, { events: data! })}
						leftIcon={<AddIcon />}
					>
						{messages.addNewEvent}
					</Button>
				</Flex>
			)}
			{_user.role === 'master' &&
				teamListOptions &&
				teamListOptions?.length > 0 && (
					<Flex direction='column' gap='12px' mr='auto' maxWidth='300px' mb={4}>
						<CustomSelect
							placeholder='Selecione o time'
							variant='filled'
							value={team}
							onChange={(newValue) => {
								setTeam(newValue as Option<string>)
							}}
							isClearable
							options={teamListOptions}
							defaultValue={{
								value: 2,
								label: 'Eunagarupa',
							}}
						/>
					</Flex>
				)}

			<Calendar
				date={currentDate}
				onNavigate={(newDate) => setCurrentDate(newDate)}
				localizer={localizer}
				events={data}
				messages={messages}
				formats={formats}
				onSelectEvent={(event) => {
					navigate(`/eventos/${event.id}`)
					dispatch(
						navigationCreators.add({
							route: { name: event.title, path: `/eventos/${event.id}` },
							loading: true,
						})
					)
				}}
				style={{ height: '800px' }}
			/>
		</Box>
	)
}
