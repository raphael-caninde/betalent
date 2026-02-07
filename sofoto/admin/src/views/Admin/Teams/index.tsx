import { useState } from 'react'

import { Pagination } from '@/components/molecules'
import { teamRepository } from '@/repositories'
import { Loading } from '@/views/Loading'
import { AddIcon } from '@chakra-ui/icons'
import { Box, Button, Flex } from '@chakra-ui/react'
import NiceModal from '@ebay/nice-modal-react'

import CreateTeam from './components/CreateTeam'
import TeamsList from './components/TeamsList'

export default function Teams() {
	const [page, setPage] = useState(1)
	const { data, isLoading, isSuccess } = teamRepository.useListQuery({})

	if (isLoading) {
		return <Loading />
	}

	return (
		<Box pt={{ base: '130px', md: '80px', xl: '80px' }}>
			<Flex minWidth='100%' wrap='wrap'>
				<Button
					variant='brand'
					width={{ base: '100%', md: 'max-content' }}
					leftIcon={<AddIcon />}
					mb='1rem'
					ml='auto'
					onClick={() => NiceModal.show(CreateTeam)}
				>
					Adicionar Time
				</Button>
				{isSuccess && (
					<TeamsList
						captions={[
							'Nome',
							'Slug',
							'Endereço',
							'Fotógrafo',
							'Produto físico',
							'Ações',
						]}
						data={data}
					/>
				)}
			</Flex>
			{isSuccess && (
				<Pagination page={page} setPage={setPage} meta={data?.meta} />
			)}
		</Box>
	)
}
