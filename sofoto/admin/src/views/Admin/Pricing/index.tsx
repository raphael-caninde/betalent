// import { useEffect } from 'react'

import priceRepository from '@/repositories/priceRepository'
import { useAppSelector } from '@/store/hooks'
import { Loading } from '@/views/Loading'
import { AddIcon, EditIcon } from '@chakra-ui/icons'
import { Box, Button, Flex } from '@chakra-ui/react'
import NiceModal from '@ebay/nice-modal-react'

import PricesList from './components/PricesList'
import StorePrice from './components/StorePrice'

export default function Pricing() {
	const {
		auth: { user },
	} = useAppSelector((state) => state)

	const _user = user!

	const { data, isLoading, isSuccess } = priceRepository.useListQuery({
		teamId: _user.team.id,
	})

	if (isLoading) {
		return <Loading />
	}

	return (
		<Box pt={{ base: '130px', md: '80px', xl: '80px' }}>
			<Flex minWidth='100%' gap='16px' wrap='wrap' />

			{isSuccess && (
				<PricesList
					captions={[
						'preço normal',
						'preço 21 dias',
						'preço 60 dias',
						'2 fotos - %',
						'3 fotos - %',
						'4 fotos - %',
						'5 fotos - %',
						'6 ou mais fotos - %',
					]}
					data={data}
				/>
			)}
			<Button
				variant='brand'
				mt='4'
				width={{ base: '100%', md: 'max-content' }}
				leftIcon={data && data?.length > 0 ? <EditIcon /> : <AddIcon />}
				ml='auto'
				onClick={() =>
					NiceModal.show(StorePrice, {
						priceValues: data && data?.length > 0 ? data[0] : undefined,
					})
				}
			>
				{data && data.length > 0 ? 'Editar Preços' : 'Adicionar Novos Preços'}
			</Button>
		</Box>
	)
}
