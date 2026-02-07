import { useState } from 'react'

import { CustomSelect } from '@/components/atoms'
import { Pagination } from '@/components/molecules'
import { tagRepository, teamRepository } from '@/repositories'
import { useAppSelector } from '@/store/hooks'
import { Loading } from '@/views/Loading'
import { AddIcon } from '@chakra-ui/icons'
import { Box, Button, Flex } from '@chakra-ui/react'
import NiceModal from '@ebay/nice-modal-react'

import CreateTag from './components/CreateTag'
import TagsList from './components/TagsList'

export default function Tags() {
	const [page, setPage] = useState(1)
	const [team, setTeam] = useState<Option<number>>()
	const {
		auth: { user },
	} = useAppSelector((state) => state)

	const { data, isLoading, isSuccess } = tagRepository.useListQuery({
		page,
		teamId: team?.value || undefined,
	})

	const { data: dataTeam = { data: [] } } =
		user?.role === 'master' ? teamRepository.useListQuery({}) : {}

	if (isLoading) {
		return <Loading />
	}

	return (
		<Box pt={{ base: '130px', md: '80px', xl: '80px' }}>
			<Flex minWidth='100%' wrap='wrap'>
				{user?.role === 'master' && (
					<Flex mb='10px' direction='row'>
						<CustomSelect
							placeholder='Selecione um time'
							variant='filled'
							value={team}
							onChange={(newValue) => {
								setPage(1)
								setTeam(newValue as Option<number>)
							}}
							isClearable
							options={(dataTeam?.data || []).map(
								(_team: { id: number; name: string }) => ({
									label: _team.name,
									value: _team.id,
								})
							)}
						/>
					</Flex>
				)}
				<Button
					variant='brand'
					width={{ base: '100%', md: 'max-content' }}
					leftIcon={<AddIcon />}
					mb='1rem'
					ml='auto'
					onClick={() => NiceModal.show(CreateTag)}
				>
					Adicionar Tag
				</Button>
				{isSuccess && (
					<TagsList
						captions={['Nome', 'Tipo', 'Uploads', 'Subtipo', 'Time', 'Ações']}
						data={data}
					/>
				)}

				{isSuccess && data && (
					<Pagination page={page} setPage={setPage} meta={data.meta} />
				)}
			</Flex>
		</Box>
	)
}
