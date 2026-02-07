import React, { Fragment, useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'

import { successMessages } from '@/constants/feedbackMessages'
import {
	Button,
	Input,
	Loader,
	ModalBase,
	Paragraph,
	SelectMove,
	Small,
	Title,
} from '@components/atoms'
import { FormNewNotebookValue } from '@components/atoms/QuestionNotebook'
import SearchInput from '@components/atoms/SearchInput'
import {
	Add16Filled,
	Bookmark20Regular,
	Delete20Regular,
	Edit20Regular,
	Folder20Filled,
	Folder20Regular,
	FolderAdd20Regular,
	FolderArrowRight20Regular,
	Link20Regular,
	MoreVertical16Regular,
} from '@fluentui/react-icons'
import { Menu, Transition } from '@headlessui/react'
import { handleShareLink } from '@helpers'
import { yupResolver } from '@hookform/resolvers/yup'
import {
	CreateFilterInFolderRequest,
	FilterClientResponseType,
} from '@models/filter.model'
import { EditNotebookRequest } from '@models/notebook.model'
import { filterInFolderClientSchema } from '@schemas/filters/filters.schema'
import { newNotebookSchema } from '@schemas/questions/questions.schema'
import { filterAPI } from '@services/FiltersAPI'
import { notificationCreators } from '@store/ducks/notification'
import { useAppDispatch } from '@store/hooks'
import moment from 'moment'

import { NotebooksStyles } from '../Notebooks/style'

const {
	container,
	titleIndex,
	folderCard,
	iconFolder,
	containerTitleFolder,
	iconDesc,
	buttonDropdown,
	dropdownItems,
	dropdownItemsCreateFilter,
	dropdownItem,
	containerFolder,
	containerNotebooks,
} = NotebooksStyles

export const Filters = () => {
	const [openModalEditlNotebook, setOpenModalEditlNotebook] = useState(false)
	const [openModalDeleteFilterClient, setOpenModalDeleteFilterClient] =
		useState(false)
	const [
		openModalDeleteFolderFilterClient,
		setOpenModalDeleteFolderFilterClient,
	] = useState(false)
	const [openModalFolder, setOpenModalFolder] = useState(false)
	const [openModalEditFolder, setOpenModalEditFolder] = useState(false)
	const [openModalFilterInFolder, setOpenModalFilterInFolder] = useState(false)
	const [deleteFolderFilterClient, setDeleteFolderFilterClient] = useState('')
	const [deleteFilterClient, setDeleteFilterClient] = useState('')
	const [allFiltersClient, setAllFiltersClient] =
		useState<Array<FilterClientResponseType>>()
	const [search, setSearch] = useState<string>('')

	const dispatch = useAppDispatch()

	const {
		register: registerNewNotebook,
		reset: resetNewFolder,
		handleSubmit: handleSubmitNewFolder,
		formState: { errors: errorsNewNotebook },
	} = useForm<FormNewNotebookValue>({
		resolver: yupResolver(newNotebookSchema),
	})

	const {
		register: registerEditFilter,
		reset: resetEditFilter,
		setValue: setValueEditFilter,
		handleSubmit: handleSubmitEditFilter,
		formState: { errors: errorsEditNotebook },
	} = useForm<EditNotebookRequest>({
		resolver: yupResolver(newNotebookSchema),
	})

	const {
		register: registerEditFolder,
		reset: resetEditFolder,
		setValue: setValueEditFolder,
		handleSubmit: handleSubmitEditFolder,
		formState: { errors: errorsEditFolder },
	} = useForm<EditNotebookRequest>({
		resolver: yupResolver(newNotebookSchema),
	})

	const {
		reset: resetFilterInFolder,
		setValue: setValueFilterInFolder,
		handleSubmit: handleSubmitFilterInFolder,
		watch: watchFilterInFolder,
	} = useForm<CreateFilterInFolderRequest>({
		mode: 'onBlur',
		resolver: yupResolver(filterInFolderClientSchema),
	})

	const [getAllClientFilter, { data, isSuccess, isLoading }] =
		filterAPI.useGetAllFilterClientMutation()
	const [getAllClientFolder, { data: dataAllFolder }] =
		filterAPI.useGetAllFolderClientMutation()
	const [
		getOneClientFilter,
		{ data: dataOneClientFilter, isSuccess: isSuccessOneClientFilter },
	] = filterAPI.useGetOneFilterClientMutation()
	const [createFolder, { isSuccess: isSuccessCreateFolder }] =
		filterAPI.usePostCreateFolderFilterMutation()
	const [editFolderFilter, { isSuccess: isSuccessEditFolderFilter }] =
		filterAPI.usePutFolderFilterClientMutation()
	const [editFilter, { isSuccess: isSuccessEditFilter }] =
		filterAPI.usePutFilterClientMutation()
	const [
		deleteFolderFilterClientAPI,
		{ isSuccess: isSuccessDeleteFolderFilter },
	] = filterAPI.useDeleteFolderFilterClientMutation()
	const [deleteFilterClientAPI, { isSuccess: isSuccessDeleteFilter }] =
		filterAPI.useDeleteFilterClientMutation()

	const [postFilterInFolder, { isSuccess: isSuccessFilterInFolder }] =
		filterAPI.usePostFilterInFolderMutation()

	const filterInFolderID = watchFilterInFolder('folderId')

	const navigation = useNavigate()

	const filteredAllFolder =
		dataAllFolder &&
		dataAllFolder.filter((option) =>
			option.name.toLowerCase().includes(search.toLowerCase())
		)

	const filteredAllFilters =
		allFiltersClient &&
		allFiltersClient.filter((option) =>
			option.name.toLowerCase().includes(search.toLowerCase())
		)

	const onSubmitNewFolder = handleSubmitNewFolder((payload) => {
		createFolder(payload)
	})

	const onSubmitEditBook = handleSubmitEditFilter((payload) => {
		editFilter(payload)
	})

	const onSubmitEditFolder = handleSubmitEditFolder((payload) => {
		editFolderFilter(payload)
	})

	const onSubmitFilterInFolder = handleSubmitFilterInFolder((payload) => {
		postFilterInFolder(payload)
	})

	const handleDeleteFilterClient = () => {
		if (deleteFilterClient) {
			deleteFilterClientAPI(deleteFilterClient)
		}
	}

	const handleDeleteFolderFilterClient = () => {
		if (deleteFolderFilterClient) {
			deleteFolderFilterClientAPI(deleteFolderFilterClient)
		}
	}

	useEffect(() => {
		getAllClientFilter()
		getAllClientFolder()
	}, [getAllClientFilter, getAllClientFolder])

	useEffect(() => {
		if (isSuccess && data) {
			setAllFiltersClient(data.filters)
		}
	}, [isSuccess, data])

	useEffect(() => {
		if (isSuccessCreateFolder) {
			getAllClientFilter()
			getAllClientFolder()
			resetNewFolder()
			setOpenModalFolder(false)
			dispatch(notificationCreators.show(successMessages.createdFolder))
		}
	}, [
		dispatch,
		getAllClientFilter,
		getAllClientFolder,
		isSuccessCreateFolder,
		resetNewFolder,
	])

	useEffect(() => {
		if (isSuccessEditFilter) {
			getAllClientFilter()
			resetEditFilter()
			setOpenModalEditlNotebook(false)
			dispatch(notificationCreators.show(successMessages.editedFilter))
		}
	}, [dispatch, getAllClientFilter, isSuccessEditFilter, resetEditFilter])

	useEffect(() => {
		if (isSuccessEditFolderFilter) {
			getAllClientFolder()
			resetEditFilter()
			setOpenModalEditFolder(false)
			dispatch(notificationCreators.show(successMessages.editedFolder))
		}
	}, [dispatch, getAllClientFolder, isSuccessEditFolderFilter, resetEditFilter])

	useEffect(() => {
		if (isSuccessDeleteFilter) {
			getAllClientFilter()
			setOpenModalDeleteFilterClient(false)
			setDeleteFilterClient('')
			dispatch(notificationCreators.show(successMessages.deletedFilter))
		}
	}, [dispatch, getAllClientFilter, isSuccessDeleteFilter])

	useEffect(() => {
		if (isSuccessDeleteFolderFilter) {
			getAllClientFolder()
			setOpenModalDeleteFolderFilterClient(false)
			setDeleteFolderFilterClient('')
			dispatch(notificationCreators.show(successMessages.deletedFolder))
		}
	}, [
		dispatch,
		getAllClientFolder,
		isSuccessDeleteFilter,
		isSuccessDeleteFolderFilter,
	])

	useEffect(() => {
		if (isSuccessFilterInFolder) {
			getAllClientFolder()
			setOpenModalFilterInFolder(false)
			resetFilterInFolder()
			dispatch(notificationCreators.show(successMessages.moveFilter))
		}
	}, [
		dispatch,
		getAllClientFolder,
		isSuccessFilterInFolder,
		resetFilterInFolder,
	])

	useEffect(() => {
		if (isSuccessOneClientFilter && dataOneClientFilter) {
			navigation(
				`/vade-mecum-de-questoes?filter=${JSON.stringify(
					dataOneClientFilter.filters
				)}`
			)
		}
	}, [isSuccessOneClientFilter, dataOneClientFilter, navigation])

	return (
		<div className={container()}>
			<div>
				<div className={titleIndex()}>
					<Title variant='h1' color='$neutral160'>
						Filtros salvos
					</Title>
					<div className='contentTop'>
						<SearchInput
							placeholder='Palavra chave'
							onChange={(e) => setSearch(e.target.value)}
							maxLength={30}
							value={search}
							css={{ maxWidth: '100%', '@md': { maxWidth: '287px' } }}
						/>
						<Menu as='div'>
							<div className={buttonDropdown()}>
								<Menu.Button>
									<Button css={{ minWidth: '172px' }}>
										Criar <Add16Filled />
									</Button>
								</Menu.Button>
							</div>
							<Transition
								as={Fragment}
								enter='transition ease-out duration-100'
								enterFrom='transform opacity-0 scale-95'
								enterTo='transform opacity-100 scale-100'
								leave='transition ease-in duration-75'
								leaveFrom='transform opacity-100 scale-100'
								leaveTo='transform opacity-0 scale-95'
							>
								<Menu.Items className={dropdownItemsCreateFilter()}>
									<Menu.Item>
										<button
											type='button'
											className={dropdownItem()}
											onClick={() => {
												setOpenModalFolder(!openModalFolder)
											}}
										>
											<FolderAdd20Regular /> Criar Pasta
										</button>
									</Menu.Item>
								</Menu.Items>
							</Transition>
						</Menu>
					</div>
				</div>
			</div>

			{filteredAllFolder && filteredAllFolder.length > 0 && (
				<Title variant='h2' color='$neutral110'>
					Pastas
				</Title>
			)}

			<div className={containerFolder()}>
				{filteredAllFolder &&
					filteredAllFolder.map((item, key) => {
						return (
							<div className={folderCard()} key={key}>
								<Link to={`/filtros-salvos/pasta/${item.id}`}>
									<div className={iconDesc()}>
										<div className={iconFolder()}>
											<Folder20Regular />
										</div>
										<div className={containerTitleFolder()}>
											<Paragraph
												paragraphType='p1'
												css={{ color: '$neutral100' }}
											>
												{item.name}
											</Paragraph>

											<Small smallType='small1' css={{ color: '$neutral90' }}>
												Criado em {moment(item.created_at).format('MM/YYYY')} |{' '}
												{item.clientFiltersCount} filtros
											</Small>
										</div>
									</div>
								</Link>

								<Menu as='div'>
									<div className={buttonDropdown()}>
										<Menu.Button>
											<MoreVertical16Regular />
										</Menu.Button>
									</div>
									<Transition
										as={Fragment}
										enter='transition ease-out duration-100'
										enterFrom='transform opacity-0 scale-95'
										enterTo='transform opacity-100 scale-100'
										leave='transition ease-in duration-75'
										leaveFrom='transform opacity-100 scale-100'
										leaveTo='transform opacity-0 scale-95'
									>
										<Menu.Items className={dropdownItems()}>
											<Menu.Item>
												<button
													type='button'
													className={dropdownItem()}
													onClick={() => {
														handleShareLink({
															type: 'folderFilter',
															id: item.id,
														})
														dispatch(
															notificationCreators.show(
																successMessages.copyLink
															)
														)
													}}
												>
													<Link20Regular /> Compartilhar
												</button>
											</Menu.Item>
											<Menu.Item>
												<button
													type='button'
													className={dropdownItem()}
													onClick={() => {
														setValueEditFolder('name', item.name)
														setValueEditFolder('id', String(item.id))
														setOpenModalEditFolder(true)
													}}
												>
													<Edit20Regular /> Renomear
												</button>
											</Menu.Item>
											<Menu.Item>
												<button
													type='button'
													className={dropdownItem()}
													onClick={() => {
														setOpenModalDeleteFolderFilterClient(
															!openModalDeleteFilterClient
														)
														setDeleteFolderFilterClient(String(item.id))
													}}
												>
													<Delete20Regular /> Excluir
												</button>
											</Menu.Item>
										</Menu.Items>
									</Transition>
								</Menu>
							</div>
						)
					})}
			</div>

			<Title variant='h2' color='$neutral110'>
				Filtros
			</Title>

			<div className={containerNotebooks()}>
				{isLoading ? (
					<Loader />
				) : (
					filteredAllFilters?.map(({ name, id, createdAt }, key) => {
						return (
							<div className={folderCard()} key={key}>
								<button type='button' className={iconDesc()}>
									<div className={iconFolder()}>
										<Bookmark20Regular />
									</div>

									<div
										onClick={() => {
											getOneClientFilter(id)
										}}
										className={containerTitleFolder()}
									>
										<Paragraph
											paragraphType='p1'
											css={{ color: '$neutral100' }}
										>
											{name}
										</Paragraph>

										<Small smallType='small1' css={{ color: '$neutral90' }}>
											Criado em {moment(createdAt).format('MM/YYYY')}
										</Small>
									</div>
								</button>

								<Menu as='div'>
									<div className={buttonDropdown()}>
										<Menu.Button>
											<MoreVertical16Regular />
										</Menu.Button>
									</div>
									<Transition
										as={Fragment}
										enter='transition ease-out duration-100'
										enterFrom='transform opacity-0 scale-95'
										enterTo='transform opacity-100 scale-100'
										leave='transition ease-in duration-75'
										leaveFrom='transform opacity-100 scale-100'
										leaveTo='transform opacity-0 scale-95'
									>
										<Menu.Items className={dropdownItems()}>
											<Menu.Item>
												<button
													type='button'
													className={dropdownItem()}
													onClick={() => {
														handleShareLink({ type: 'filter', id })
														dispatch(
															notificationCreators.show(
																successMessages.copyLink
															)
														)
													}}
												>
													<Link20Regular /> Compartilhar
												</button>
											</Menu.Item>
											<Menu.Item>
												<button
													type='button'
													className={dropdownItem()}
													onClick={() => {
														setValueFilterInFolder('clientFilterId', id)
														setOpenModalFilterInFolder(true)
													}}
												>
													<FolderArrowRight20Regular />
													Mover
												</button>
											</Menu.Item>
											<Menu.Item>
												<button
													type='button'
													className={dropdownItem()}
													onClick={() => {
														setValueEditFilter('name', name)
														setValueEditFilter('id', String(id))
														setOpenModalEditlNotebook(!openModalEditlNotebook)
													}}
												>
													<Edit20Regular /> Renomear
												</button>
											</Menu.Item>
											<Menu.Item>
												<button
													type='button'
													className={dropdownItem()}
													onClick={() => {
														setOpenModalDeleteFilterClient(
															!openModalDeleteFilterClient
														)
														setDeleteFilterClient(String(id))
													}}
												>
													<Delete20Regular /> Excluir
												</button>
											</Menu.Item>
										</Menu.Items>
									</Transition>
								</Menu>
							</div>
						)
					})
				)}
			</div>

			<ModalBase
				title='Criar Pasta'
				open={openModalFolder}
				onOpenChange={setOpenModalFolder}
			>
				<form onSubmit={onSubmitNewFolder} style={{ width: '100%' }}>
					<Input
						placeholder='Digite o nome da pasta...'
						error={errorsNewNotebook.name?.message}
						{...registerNewNotebook('name')}
						css={{ marginBottom: '34px', marginTop: '58px' }}
					/>
					<div style={{ display: 'flex', gap: '26px', marginTop: '34px' }}>
						<Button>Salvar</Button>
						<Button
							outlined
							onClick={() => {
								setOpenModalFolder(false)
								resetNewFolder()
							}}
						>
							Cancelar
						</Button>
					</div>
				</form>
			</ModalBase>

			<ModalBase
				title='Renomear filtro'
				open={openModalEditlNotebook}
				onOpenChange={setOpenModalEditlNotebook}
			>
				<form onSubmit={onSubmitEditBook} style={{ width: '100%' }}>
					<Input
						placeholder='Digite o nome do filtro...'
						error={errorsEditNotebook.name?.message}
						{...registerEditFilter('name')}
						css={{ marginBottom: '34px', marginTop: '58px' }}
					/>
					<div style={{ display: 'flex', gap: '26px', marginTop: '34px' }}>
						<Button>Salvar</Button>
						<Button
							outlined
							onClick={() => {
								setOpenModalEditlNotebook(false)
								resetEditFilter()
							}}
						>
							Cancelar
						</Button>
					</div>
				</form>
			</ModalBase>

			<ModalBase
				title='Renomear pasta'
				open={openModalEditFolder}
				onOpenChange={setOpenModalEditFolder}
			>
				<form onSubmit={onSubmitEditFolder} style={{ width: '100%' }}>
					<Input
						placeholder='Digite o nome do filtro...'
						error={errorsEditFolder.name?.message}
						{...registerEditFolder('name')}
						css={{ marginBottom: '34px', marginTop: '58px' }}
					/>
					<div style={{ display: 'flex', gap: '26px', marginTop: '34px' }}>
						<Button>Salvar</Button>
						<Button
							outlined
							onClick={() => {
								setOpenModalEditFolder(false)
								resetEditFolder()
							}}
						>
							Cancelar
						</Button>
					</div>
				</form>
			</ModalBase>

			<ModalBase
				title='Excluir Filtro'
				open={openModalDeleteFilterClient}
				onOpenChange={setOpenModalDeleteFilterClient}
			>
				<div>
					<Title variant='h4' color='$neutral160'>
						Deseja apagar todo este filtro?
					</Title>
					<div style={{ display: 'flex', gap: '26px', marginTop: '34px' }}>
						<Button onClick={handleDeleteFilterClient}>Apagar</Button>
						<Button
							outlined
							onClick={() => {
								setOpenModalDeleteFilterClient(!openModalDeleteFilterClient)
							}}
						>
							Cancelar
						</Button>
					</div>
				</div>
			</ModalBase>

			<ModalBase
				title='Excluir Pasta'
				open={openModalDeleteFolderFilterClient}
				onOpenChange={setOpenModalDeleteFolderFilterClient}
			>
				<div>
					<Title variant='h4' color='$neutral160'>
						Deseja apagar a pasta?
					</Title>
					<div style={{ display: 'flex', gap: '26px', marginTop: '34px' }}>
						<Button onClick={handleDeleteFolderFilterClient}>Apagar</Button>
						<Button
							outlined
							onClick={() => {
								setOpenModalDeleteFolderFilterClient(false)
							}}
						>
							Cancelar
						</Button>
					</div>
				</div>
			</ModalBase>

			<ModalBase
				title='Mover Filtro'
				open={openModalFilterInFolder}
				onOpenChange={(e) => {
					resetFilterInFolder()
					setOpenModalFilterInFolder(e)
				}}
			>
				<div
					style={{ display: 'flex', flexDirection: 'column', width: '100%' }}
				>
					<form
						onSubmit={onSubmitFilterInFolder}
						style={{
							marginTop: '34px',
							display: 'flex',
							flexDirection: 'column',
						}}
					>
						<SelectMove
							options={
								(dataAllFolder &&
									dataAllFolder.map((folder) => {
										return { value: folder.id, option: folder.name }
									})) ||
								[]
							}
							onChange={(e) => {
								setValueFilterInFolder('folderId', Number(e.value))
							}}
						/>

						<div
							style={{
								display: 'flex',
								justifyContent: 'space-between',
								alignItems: 'center',
								gap: '26px',
								marginTop: '17px',
								paddingLeft: '16px',
							}}
						>
							<Folder20Filled />
							{filterInFolderID ? (
								<Button css={{ maxWidth: '164px' }}>Mover</Button>
							) : (
								<Button disabled css={{ maxWidth: '164px' }}>
									Mover para cá
								</Button>
							)}
						</div>
					</form>
				</div>
			</ModalBase>
		</div>
	)
}
