import { useEffect, useState } from 'react'

import { CustomSelect } from '@/components/atoms'
import { teamRepository } from '@/repositories'
import { eventService } from '@/services'
import { useAppSelector } from '@/store/hooks'
import { Loading } from '@/views/Loading'
import { Box, Flex } from '@chakra-ui/react'

import EventList from './components/EventList'

export default function FastGrouper() {
	const [team, setTeam] = useState<Option<string | number>>({
		value: 2,
		label: 'Eunagarupa',
	})
	const [teamListOptions, setTeamListOptions] =
		useState<Array<{ label: string; value: string | number }>>()

	const {
		auth: { user },
	} = useAppSelector((state) => state)

	const _user = user!

	const [getTeamList, { data: dataTeams, isSuccess: isSuccessTeams }] =
		teamRepository.useGetTeamsListMutation()

	const { data, isLoading, isSuccess } = eventService.list({
		team:
			_user.role === 'master'
				? Number(team?.value) || _user.team.id
				: undefined,
		notPublished: true,
	})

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

	if (isLoading) {
		return <Loading />
	}

	return (
		<Box pt={{ base: '130px', md: '80px', xl: '80px' }}>
			<Flex minWidth='100%' gap='16px' wrap='wrap'>
				{_user.role === 'master' &&
					teamListOptions &&
					teamListOptions?.length > 0 && (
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
					)}
				{isSuccess && (
					<EventList captions={['title', 'ocorreu_em']} data={data} />
				)}
			</Flex>
		</Box>
	)
}
