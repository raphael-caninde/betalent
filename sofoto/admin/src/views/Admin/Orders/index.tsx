import { useEffect, useMemo, useState } from 'react'

import { CustomSelect } from '@/components/atoms'
import { Pagination } from '@/components/molecules'
import { teamRepository } from '@/repositories'
import orderRepository from '@/repositories/orderRepository'
import googleDriveService from '@/services/googleDriveService'
import { useAppSelector } from '@/store/hooks'
import { Loading } from '@/views/Loading'
import { AddIcon, RepeatIcon, SearchIcon } from '@chakra-ui/icons'
import {
	Box,
	Button,
	Flex,
	Input,
	InputGroup,
	InputRightAddon,
	useColorModeValue,
} from '@chakra-ui/react'
import NiceModal from '@ebay/nice-modal-react'
import debounce from 'lodash.debounce'

import CreateOrder from './components/CreateOrder'
import OrdersList from './components/OrdersList'

export default function Orders() {
	const [page, setPage] = useState(1)
	const [status, setStatus] = useState<Option<string>>()
	const [search, setSearch] = useState<string>('')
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

	const { data, isLoading, isSuccess } = orderRepository.useListOrdersQuery({
		page,
		status: status?.value || 'all',
		search,
		teamId: _user.team.id,
		paramTeamId:
			_user.role === 'master'
				? Number(team?.value) || _user.team.id
				: undefined,
	})

	const handleChange = (e: React.FocusEvent<HTMLInputElement, Element>) => {
		setPage(1)
		setSearch(e.target.value)
	}

	const { execute: uploadFromGoogleDrive } =
		googleDriveService.uploadFromGoogleDrive()

	const colors = {
		textInput: useColorModeValue('navy.700', 'white'),
		textInputPlaceholder: useColorModeValue('gray.400', 'gray.500'),
	}

	const debouncedResults = useMemo(() => {
		return debounce(handleChange, 300)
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

	useEffect(() => {
		return () => {
			debouncedResults.cancel()
		}
	})

	if (isLoading) {
		return <Loading />
	}

	return (
		<Box pt={{ base: '130px', md: '80px', xl: '80px' }}>
			<Flex minWidth='100%' gap='16px' wrap='wrap'>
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
						{ value: 'refunded', label: 'Reembolsado' },
						{ value: 'dispatched', label: 'Despachado' },
						{ value: 'awaiting_payment', label: 'Esperando pagamento' },
					]}
				/>
				{_user.role === 'master' &&
					teamListOptions &&
					teamListOptions?.length > 0 && (
						<CustomSelect
							placeholder='Selecione o time'
							variant='filled'
							value={status}
							onChange={(newValue) => {
								setPage(1)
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

				<InputGroup width={{ base: '100%', md: 'max-content' }}>
					<Input
						type='text'
						placeholder='id, nome, código, pagamento'
						variant='outline'
						_placeholder={{
							color: colors.textInputPlaceholder,
						}}
						width={{ base: '100%', md: 'max-content' }}
						textColor={colors.textInput}
						onChange={debouncedResults}
					/>
					<InputRightAddon>
						<SearchIcon />
					</InputRightAddon>
				</InputGroup>
				<Button
					variant='brand'
					width={{ base: '100%', md: 'max-content' }}
					leftIcon={<AddIcon />}
					ml='auto'
					onClick={() => NiceModal.show(CreateOrder)}
				>
					Adicionar Pedido
				</Button>
				<Button
					variant='brand'
					width={{ base: '100%', md: 'max-content' }}
					leftIcon={<RepeatIcon />}
					onClick={() => uploadFromGoogleDrive()}
				>
					Buscar do Drive
				</Button>
				{isSuccess && (
					<OrdersList
						captions={[
							'id',
							'Cliente',
							'Pagamento',
							'Status',
							'Eventos',
							'Pago em',
							'Códigos',
							'Grupo de Imagens',
							'Ações',
						]}
						data={data}
					/>
				)}
			</Flex>
			{isSuccess && data && (
				<Pagination page={page} setPage={setPage} meta={data.meta} />
			)}
		</Box>
	)
}
