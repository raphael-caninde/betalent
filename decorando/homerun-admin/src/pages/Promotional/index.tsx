import React, { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { Breadcrumb, PageTitle, Pagination, Template } from '@components'
import Button from '@components/Button'
import Divider from '@components/Divider'
import EmptyRow from '@components/EmptyRow'
import Flex from '@components/Flex'
import SearchInput from '@components/SearchInput'
import Spinner from '@components/Spinner'
import Table from '@components/Table'
import Td from '@components/Td'
import Tr from '@components/Tr'
import { successMessages } from '@constants/feedbackMessages'
import {
	PencilAltIcon,
	StatusOnlineIcon,
	TrashIcon,
} from '@heroicons/react/outline'
import { promotionalApi } from '@services/PromotionalLPApi'
import { loadingModal, openAlertModal } from '@store/ducks/modal'
import { notificationCreators } from '@store/ducks/notification'
import { useAppDispatch } from '@store/hooks'
import { useFilters, useInputBounce, useQuery } from '@utils/hooks'

const styles = {
	searchContainer: 'gap-[8px] mb-[32px] mt-[32px] items-end flex-wrap',
	tag: 'font-medium text-blue-600 underline underline-offset-2',
	divider: 'mt-[32px] mb-[12px]',
	avatar: 'rounded-full max-w-[40px] max-h-[40px] min-w-[40px] min-h-[40px]',
}

function ListPromotional() {
	const pages = [{ name: 'Usuários', href: '#', current: true }]
	const dispatch = useAppDispatch()
	const query = useQuery()
	const navigate = useNavigate()

	const pageQuery = Number(query.get('page')) || 1
	const searchQs = query.get('search') || ''

	const [search, setSearch] = useState(decodeURIComponent(searchQs))
	const [searchQuery, setSearchQuery] = useState(decodeURIComponent(searchQs))
	const [page, setPage] = useState(pageQuery)

	const { data, isLoading } = promotionalApi.useListQuery({
		page,
		search: encodeURIComponent(searchQuery),
	})

	const searchCallback = useCallback(
		(value: string) => {
			navigate('/promocional?page=1')
			setSearchQuery(value)
		},
		[navigate]
	)

	const [
		deletePromotional,
		{ isLoading: loadingDelete, isSuccess: deleteSuccess },
	] = promotionalApi.useDeleteMutation()

	const [
		activatePromotional,
		{ isLoading: loadingActivate, isSuccess: activateSuccess },
	] = promotionalApi.useActivateMutation()

	useEffect(() => {
		dispatch(loadingModal({ loading: loadingDelete }))

		if (deleteSuccess) {
			dispatch(notificationCreators.show(successMessages.deletePromotionalLP))
		}
	}, [dispatch, loadingDelete, deleteSuccess])

	useEffect(() => {
		dispatch(loadingModal({ loading: loadingActivate }))

		if (activateSuccess) {
			dispatch(notificationCreators.show(successMessages.activatePromotionalLP))
		}
	}, [dispatch, loadingActivate, activateSuccess])

	useEffect(() => {
		setPage(pageQuery)
	}, [pageQuery])

	useInputBounce(search, searchCallback)

	useFilters({
		search: searchQuery,
		fallbackUrl: '/promocional',
	})

	return (
		<>
			<Template>
				<Breadcrumb pages={pages} />
				<PageTitle title='Página Promocional' />
				<Flex className={styles.searchContainer}>
					<SearchInput
						value={search}
						onChange={(e) => setSearch(e.target.value)}
						className='flex-1'
						placeholder='Buscar Página promocional'
					/>

					<Button
						onClick={() => {
							navigate('/promocional/criar')
						}}
					>
						Adicionar Página Promocional
					</Button>
				</Flex>

				{isLoading ? (
					<div className='flex justify-center'>
						<Spinner size='md' />
					</div>
				) : (
					<Table
						th={[
							{
								label: 'nome',
							},
							{ label: 'e-mail' },
							{ label: 'ações' },
						]}
					>
						{data?.data && data?.data?.length > 0 ? (
							data?.data.map(({ id, promotionalTitle, isActive }) => (
								<Tr key={id}>
									<Td>
										<Link to={`/promocional/${id}`}>
											<Flex className='items-center gap-4'>
												{promotionalTitle}
											</Flex>
										</Link>
									</Td>
									<Td>
										<Link to={`/promocional/${id}`}>
											<Flex className='items-center gap-4'>
												{isActive ? 'Ativo' : 'Inativo'}
											</Flex>
										</Link>
									</Td>

									<Td>
										<Flex className='items-center gap-4'>
											<Button
												className='!px-2 !py-2'
												leftIcon={<PencilAltIcon />}
												disabled={false}
												variant='outline'
												onClick={() => navigate(`/promocional/${id}`)}
											>
												<></>
											</Button>
											<Button
												className='!px-2 !py-2'
												leftIcon={<TrashIcon />}
												disabled={false}
												variant='outline'
												onClick={() => {
													const removePromotionalLP = {
														title: 'Remover Página Promocional',
														message:
															'Tem certeza que deseja remover a página promocional? Você perderá todos os registros relacionados, como leads.',
														buttonLabel: 'Remover Página Promocional',
														onClick: () => {
															deletePromotional({ id })
														},
													}

													dispatch(openAlertModal(removePromotionalLP))
												}}
											>
												<></>
											</Button>
											{!isActive && (
												<Button
													className='!px-2 !py-2'
													leftIcon={<StatusOnlineIcon />}
													disabled={false}
													variant='outline'
													onClick={() => {
														const removePromotionalLP = {
															title: 'Ativar Página Promocional',
															message:
																'Tem certeza que deseja ativar está página? Qualquer página ativa será desativada.',
															buttonLabel: 'Ativar Página Promocional',
															onClick: () => {
																activatePromotional({ id })
															},
														}

														dispatch(openAlertModal(removePromotionalLP))
													}}
												>
													<></>
												</Button>
											)}
										</Flex>
									</Td>
								</Tr>
							))
						) : (
							<EmptyRow tdAmount={3} message='Nenhum usuário encontrado' />
						)}
					</Table>
				)}

				<Divider className={styles.divider} />
				{data?.data && data?.data?.length > 0 && (
					<Pagination
						pageCount={data?.meta.lastPage || 0}
						maxAmount={data?.meta.total || 0}
						perPage={data?.meta.perPage || 0}
					/>
				)}
			</Template>
		</>
	)
}

export default ListPromotional
