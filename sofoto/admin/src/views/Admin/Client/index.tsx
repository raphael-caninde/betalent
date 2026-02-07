import { useState } from 'react'
import { useParams } from 'react-router-dom'

import { CustomSelect } from '@/components/atoms'
import { ItemsDivided, Pagination } from '@/components/molecules'
import { Modal } from '@/components/organisms'
import { useNavigationName } from '@/hooks'
import clientService from '@/services/clientService'
import { useAppSelector } from '@/store/hooks'
import { Loading } from '@/views/Loading'
import { CloseIcon, EditIcon } from '@chakra-ui/icons'
import { Box, Button, Center, Flex, Heading } from '@chakra-ui/react'
import NiceModal from '@ebay/nice-modal-react'

import EditClient from './components/EditClient'
import OrdersList from './components/OrderList'

export default function Client() {
	const [page, setPage] = useState(1)
	const [status, setStatus] = useState<Option<string>>()

	const navigationName = useNavigationName()

	const { id: clientId } = useParams()

	const {
		data: orders,
		isLoading,
		isSuccess,
	} = clientService.showOrdersClient({
		page,
		status: status?.value || 'all',
		id: Number(clientId),
	})
	const {
		auth: { user },
	} = useAppSelector((state) => state)

	const _user = user!
	const { data: clientInfo, isLoading: isLoadingClient } =
		clientService.showClient({
			id: Number(clientId),
		})

	const { execute: deleteClient } = clientService.deleteClient({
		id: Number(clientId),
	})

	if (isLoadingClient || isLoading) {
		return <Loading />
	}

	return (
		<>
			<Box pt={{ base: '130px', md: '80px', xl: '80px' }}>
				<Center>
					<Heading>{navigationName}</Heading>
				</Center>

				<ItemsDivided
					items={[
						{
							title: clientInfo?.email || '',
							subtitle: clientInfo?.telephone || '',
						},
						{
							title: clientInfo?.instagram || 'Sem instagram',
							subtitle: '',
						},
					]}
				/>
				<Flex minWidth='100%' mt='1rem' gap='30px' wrap='wrap'>
					{['admin', 'master'].includes(_user.role) && (
						<>
							<Button
								variant='brand'
								width={{ base: '100%', md: 'max-content' }}
								leftIcon={<EditIcon />}
								mb='1rem'
								mr='auto'
								onClick={() =>
									NiceModal.show(EditClient, {
										clientId: clientInfo!.id,
										clientInfo: clientInfo!,
									})
								}
							>
								Editar Cliente
							</Button>
							<Button
								variant='danger'
								width={{ base: '100%', md: 'max-content' }}
								leftIcon={<CloseIcon />}
								mb='1rem'
								ml='auto'
								onClick={() =>
									NiceModal.show(Modal.Confirm, {
										title: 'Deseja excluir este cliente?',
										message: 'Essa ação não pode ser desfeita.',
										buttonLabel: 'Excluir',
										variant: 'brand',
										onConfirm: () => deleteClient(),
									})
								}
							>
								Excluir Cliente
							</Button>
						</>
					)}
					<CustomSelect
						placeholder='Selecione um status'
						variant='filled'
						value={status}
						onChange={(newValue) => {
							setPage(1)
							setStatus(newValue as Option<string>)
						}}
						isClearable
						options={[
							{ value: 'cancelled', label: 'Cancelado' },
							{ value: 'delivered', label: 'Entregue' },
							{ value: 'paid', label: 'Pago' },
							{ value: 'pending', label: 'Pendente' },
							{ value: 'draft', label: 'Rascunho' },
							{ value: 'dispatched', label: 'Despachado' },
							{ value: 'refunded', label: 'Reembolsado' },
						]}
					/>
					{isSuccess && (
						<OrdersList
							captions={['id', 'Pagamento', 'Status', 'Eventos', 'Códigos']}
							data={orders}
						/>
					)}
				</Flex>
				{orders?.data.length && (
					<Pagination page={page} setPage={setPage} meta={orders!.meta} />
				)}
			</Box>
		</>
	)
}
