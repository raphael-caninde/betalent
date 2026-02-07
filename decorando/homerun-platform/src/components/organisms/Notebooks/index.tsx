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
	Book20Regular,
	BookAdd20Regular,
	BookExclamationMark20Regular,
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
	EditNotebookRequest,
	NotebookProps,
	NotebookToFolderRequest,
} from '@models/notebook.model'
import { notebookInFolderClientSchema } from '@schemas/notebooks/notebooks.schema'
import { newNotebookSchema } from '@schemas/questions/questions.schema'
import { notebookAPI } from '@services/NotebookAPI'
import { notificationCreators } from '@store/ducks/notification'
import { useAppDispatch } from '@store/hooks'
import moment from 'moment'

import { NotebooksStyles } from './style'

const {
	container,
	titleIndex,
	folderCard,
	iconFolder,
	containerTitleFolder,
	iconDesc,
	buttonDropdown,
	dropdownItems,
	dropdownItemsCreate,
	dropdownItem,
	containerFolder,
	containerNotebooks,
} = NotebooksStyles

export const Notebooks = () => {
	const [openModalNotebook, setOpenModalNotebook] = useState(false)
	const [openModalEditlNotebook, setOpenModalEditlNotebook] = useState(false)
	const [openModalDeleteNotebook, setOpenModalDeleteNotebook] = useState(false)
	const [openModalFolder, setOpenModalFolder] = useState(false)
	const [openModalEditFolder, setOpenModalEditFolder] = useState(false)
	const [
		openModalDeleteFolderNotebookClient,
		setOpenModalDeleteFolderNotebookClient,
	] = useState(false)
	const [openModalNotebookInFolder, setOpenModalNotebookInFolder] =
		useState(false)
	const [deleteFolderNotebookClient, setDeleteFolderNotebookClient] =
		useState('')
	const [deleteNotebook, setDeleteNotebook] = useState('')
	const [allNotebook, setAllwNotebook] = useState<Array<NotebookProps>>()
	const [search, setSearch] = useState<string>('')

	const {
		register: registerNewNotebook,
		reset: resetNewNotebook,
		handleSubmit: handleSubmitNewNotebook,
		formState: { errors: errorsNewNotebook },
	} = useForm<FormNewNotebookValue>({
		resolver: yupResolver(newNotebookSchema),
	})

	const {
		register: registerEditNotebook,
		reset: resetEditNotebook,
		setValue: setValueEditNotebook,
		handleSubmit: handleSubmitEditNotebook,
		formState: { errors: errorsEditNotebook },
	} = useForm<EditNotebookRequest>({
		resolver: yupResolver(newNotebookSchema),
	})

	const {
		register: registerNewFolder,
		reset: resetNewFolder,
		handleSubmit: handleSubmitNewFolder,
		formState: { errors: errorsNewFolder },
	} = useForm<FormNewNotebookValue>({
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
		reset: resetNotebookInFolder,
		setValue: setValueNotebookInFolder,
		handleSubmit: handleSubmitNotebookInFolder,
		watch: watchNotebookInFolder,
	} = useForm<NotebookToFolderRequest>({
		mode: 'onBlur',
		resolver: yupResolver(notebookInFolderClientSchema),
	})

	const notebookInFolderID = watchNotebookInFolder('folderId')

	const dispatch = useAppDispatch()
	const navigation = useNavigate()

	const [getAllNotebooks, { data, isSuccess, isLoading }] =
		notebookAPI.useGetAllNotebooksPageMutation()
	const [createNotebook, { isSuccess: isSuccessCreateNotebook }] =
		notebookAPI.usePostCreateNotebookMutation()
	const [editNotebook, { isSuccess: isSuccessEditNotebook }] =
		notebookAPI.usePutEditNotebookMutation()
	const [deleteNotebookAPI, { isSuccess: isSuccessDeleteNotebook }] =
		notebookAPI.useDeleteNotebookMutation()
	const [getAllFolderNotebook, { data: dataAllFolder }] =
		notebookAPI.useGetAllFolderNotebooksMutation()
	const [createFolderNotebook, { isSuccess: isSuccessCreateFolderNotebook }] =
		notebookAPI.usePostCreateNotebookFolderMutation()
	const [editFolderNotebook, { isSuccess: isSuccessEditFolderNotebook }] =
		notebookAPI.usePutEditFolderNotebookMutation()
	const [deleteFolderNotebook, { isSuccess: isSuccessDeleteFolderNotebook }] =
		notebookAPI.useDeleteFolderNotebookMutation()
	const [postNotebookInFolder, { isSuccess: isSuccessNotebookInFolder }] =
		notebookAPI.usePostNotebookInFolderMutation()

	const onSubmitNewBook = handleSubmitNewNotebook((payload) => {
		createNotebook(payload)
	})

	const onSubmitNewFolder = handleSubmitNewFolder((payload) => {
		createFolderNotebook(payload)
	})

	const onSubmitEditBook = handleSubmitEditNotebook((payload) => {
		editNotebook(payload)
	})

	const onSubmitEditFolder = handleSubmitEditFolder((payload) => {
		editFolderNotebook(payload)
	})

	const onSubmitNotebookInFolder = handleSubmitNotebookInFolder((payload) => {
		postNotebookInFolder(payload)
	})

	const handleDeleteFolderNotebook = () => {
		if (deleteFolderNotebookClient) {
			deleteFolderNotebook(deleteFolderNotebookClient)
		}
	}

	const handleDeleteNotebook = () => {
		if (deleteNotebook) {
			deleteNotebookAPI(deleteNotebook)
		}
	}

	const filteredAllFolder =
		dataAllFolder &&
		dataAllFolder.filter((option) =>
			option.name.toLowerCase().includes(search.toLowerCase())
		)

	const filteredAllNotebook =
		allNotebook &&
		allNotebook.filter((option) =>
			option.name.toLowerCase().includes(search.toLowerCase())
		)

	useEffect(() => {
		getAllNotebooks()
		getAllFolderNotebook()
	}, [getAllFolderNotebook, getAllNotebooks])

	useEffect(() => {
		if (isSuccess && data) {
			setAllwNotebook(data.notebooks)
		}
	}, [isSuccess, data])

	useEffect(() => {
		if (isSuccessCreateNotebook) {
			getAllNotebooks()
			resetNewNotebook()
			setOpenModalNotebook(false)
			dispatch(notificationCreators.show(successMessages.createdNotebook))
		}
	}, [dispatch, getAllNotebooks, isSuccessCreateNotebook, resetNewNotebook])

	useEffect(() => {
		if (isSuccessEditNotebook) {
			getAllNotebooks()
			resetEditNotebook()
			setOpenModalEditlNotebook(false)
			dispatch(notificationCreators.show(successMessages.editedNotebook))
		}
	}, [dispatch, getAllNotebooks, isSuccessEditNotebook, resetEditNotebook])

	useEffect(() => {
		if (isSuccessDeleteNotebook) {
			getAllNotebooks()
			getAllFolderNotebook()
			setOpenModalDeleteNotebook(false)
			setDeleteNotebook('')
			dispatch(notificationCreators.show(successMessages.deletedNotebook))
		}
	}, [
		dispatch,
		getAllFolderNotebook,
		getAllNotebooks,
		isSuccessDeleteNotebook,
		resetEditNotebook,
	])

	useEffect(() => {
		if (isSuccessCreateFolderNotebook) {
			getAllFolderNotebook()
			resetNewFolder()
			setOpenModalFolder(false)
			dispatch(notificationCreators.show(successMessages.createdFolder))
		}
	}, [
		dispatch,
		getAllFolderNotebook,
		isSuccessCreateFolderNotebook,
		resetNewFolder,
	])

	useEffect(() => {
		if (isSuccessEditFolderNotebook) {
			getAllFolderNotebook()
			resetEditFolder()
			setOpenModalEditFolder(false)
			dispatch(notificationCreators.show(successMessages.editedFolder))
		}
	}, [
		dispatch,
		getAllFolderNotebook,
		isSuccessEditFolderNotebook,
		resetEditFolder,
	])

	useEffect(() => {
		if (isSuccessDeleteFolderNotebook) {
			getAllFolderNotebook()
			setOpenModalDeleteFolderNotebookClient(false)
			setDeleteFolderNotebookClient('')
			dispatch(notificationCreators.show(successMessages.deletedFolder))
		}
	}, [dispatch, getAllFolderNotebook, isSuccessDeleteFolderNotebook])

	useEffect(() => {
		if (isSuccessNotebookInFolder) {
			getAllFolderNotebook()
			getAllNotebooks()
			setOpenModalNotebookInFolder(false)
			resetNotebookInFolder()
			dispatch(notificationCreators.show(successMessages.moveNotebook))
		}
	}, [
		dispatch,
		getAllFolderNotebook,
		getAllNotebooks,
		isSuccessNotebookInFolder,
		resetNotebookInFolder,
		setOpenModalNotebookInFolder,
	])

	return (
		<div className={container()}>
			<div>
				<div className={titleIndex()}>
					<Title variant='h1' color='$neutral160'>
						Cadernos
					</Title>
					<div className='contentTop'>
						<SearchInput
							placeholder='Busque pelo nome'
							onChange={(e) => setSearch(e.target.value)}
							maxLength={30}
							value={search}
							css={{ maxWidth: '100%', '@md': { maxWidth: '287px' } }}
						/>
						<Menu as='div'>
							<div className={buttonDropdown()}>
								<Menu.Button>
									<Button
										css={{
											minWidth: '174px',
											maxWidth: '174px',
										}}
									>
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
								<Menu.Items className={dropdownItemsCreate()}>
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
									<Menu.Item>
										<button
											type='button'
											className={dropdownItem()}
											onClick={() => {
												setOpenModalNotebook(!openModalNotebook)
											}}
										>
											<BookAdd20Regular /> Criar Caderno
										</button>
									</Menu.Item>
								</Menu.Items>
							</Transition>
						</Menu>
					</div>
				</div>
			</div>

			{filteredAllFolder && filteredAllFolder.length > 0 && (
				<div>
					<Title variant='h2' color='$neutral110'>
						Pastas
					</Title>

					<div className={containerFolder()}>
						{isLoading ? (
							<Loader />
						) : (
							filteredAllFolder.map((item, key) => {
								return (
									<div className={folderCard()} key={key}>
										<Link to={`/cadernos/pasta/${item.id}`}>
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

													<Small
														smallType='small1'
														css={{ color: '$neutral90' }}
													>
														Criado em{' '}
														{moment(item.created_at).format('MM/YYYY')} |{' '}
														{item.notebooksCount} cadernos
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
															onClick={() => {
																handleShareLink({
																	type: 'folderNotebook',
																	id: item.id,
																})
																dispatch(
																	notificationCreators.show(
																		successMessages.copyLink
																	)
																)
															}}
															className={dropdownItem()}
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
																setOpenModalDeleteFolderNotebookClient(true)
																setDeleteFolderNotebookClient(String(item.id))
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
				</div>
			)}

			{filteredAllNotebook && filteredAllNotebook.length > 0 && (
				<div>
					<Title variant='h2' color='$neutral110'>
						Cadernos
					</Title>

					<div className={containerNotebooks()}>
						{isLoading ? (
							<Loader />
						) : (
							filteredAllNotebook.map(({ name, id, questions, date }, key) => {
								return (
									<div className={folderCard()} key={key}>
										<Link to={String(id)} className={iconDesc()}>
											<div className={iconFolder()}>
												<Book20Regular />
											</div>
											<div className={containerTitleFolder()}>
												<Paragraph
													paragraphType='p1'
													css={{ color: '$neutral100' }}
												>
													{name}
												</Paragraph>

												<Small smallType='small1' css={{ color: '$neutral90' }}>
													Criado em {date} | {questions} questões
												</Small>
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
																navigation(`/cadernos/erros/${id}`)
															}}
														>
															<BookExclamationMark20Regular />
															Caderno de erros
														</button>
													</Menu.Item>
													<Menu.Item>
														<button
															type='button'
															onClick={() => {
																handleShareLink({
																	type: 'notebook',
																	id,
																})
																dispatch(
																	notificationCreators.show(
																		successMessages.copyLink
																	)
																)
															}}
															className={dropdownItem()}
														>
															<Link20Regular /> Compartilhar
														</button>
													</Menu.Item>
													<Menu.Item>
														<button
															type='button'
															className={dropdownItem()}
															onClick={() => {
																setValueNotebookInFolder('notebookId', id)
																setOpenModalNotebookInFolder(true)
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
																setValueEditNotebook('name', name)
																setValueEditNotebook('id', String(id))
																setOpenModalEditlNotebook(
																	!openModalEditlNotebook
																)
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
																setOpenModalDeleteNotebook(
																	!openModalDeleteNotebook
																)
																setDeleteNotebook(String(id))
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
				</div>
			)}

			<ModalBase
				title='Criar caderno'
				open={openModalNotebook}
				onOpenChange={setOpenModalNotebook}
			>
				<form onSubmit={onSubmitNewBook} style={{ width: '100%' }}>
					<Input
						placeholder='Digite o nome do caderno...'
						error={errorsNewNotebook.name?.message}
						{...registerNewNotebook('name')}
						css={{ marginBottom: '34px', marginTop: '58px' }}
					/>
					<div style={{ display: 'flex', gap: '26px', marginTop: '34px' }}>
						<Button>Salvar</Button>
						<Button
							outlined
							onClick={() => {
								setOpenModalNotebook(!openModalNotebook)
								resetNewNotebook()
							}}
						>
							Cancelar
						</Button>
					</div>
				</form>
			</ModalBase>

			<ModalBase
				title='Renomear caderno'
				open={openModalEditlNotebook}
				onOpenChange={setOpenModalEditlNotebook}
			>
				<form onSubmit={onSubmitEditBook} style={{ width: '100%' }}>
					<Input
						placeholder='Digite o nome do caderno...'
						error={errorsEditNotebook.name?.message}
						{...registerEditNotebook('name')}
						css={{ marginBottom: '34px', marginTop: '58px' }}
					/>
					<div style={{ display: 'flex', gap: '26px', marginTop: '34px' }}>
						<Button>Salvar</Button>
						<Button
							outlined
							onClick={() => {
								setOpenModalEditlNotebook(!openModalEditlNotebook)
								resetEditNotebook()
							}}
						>
							Cancelar
						</Button>
					</div>
				</form>
			</ModalBase>

			<ModalBase
				title='Excluir caderno'
				open={openModalDeleteNotebook}
				onOpenChange={setOpenModalDeleteNotebook}
			>
				<div>
					<Title variant='h4' color='$neutral160'>
						Deseja apagar todo este caderno?
					</Title>
					<div style={{ display: 'flex', gap: '26px', marginTop: '34px' }}>
						<Button onClick={handleDeleteNotebook}>Apagar</Button>
						<Button
							outlined
							onClick={() => {
								setOpenModalDeleteNotebook(!openModalDeleteNotebook)
							}}
						>
							Cancelar
						</Button>
					</div>
				</div>
			</ModalBase>

			<ModalBase
				title='Criar Pasta'
				open={openModalFolder}
				onOpenChange={setOpenModalFolder}
			>
				<form onSubmit={onSubmitNewFolder} style={{ width: '100%' }}>
					<Input
						placeholder='Digite o nome da pasta...'
						error={errorsNewFolder.name?.message}
						{...registerNewFolder('name')}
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
				title='Excluir Pasta'
				open={openModalDeleteFolderNotebookClient}
				onOpenChange={setOpenModalDeleteFolderNotebookClient}
			>
				<div>
					<Title variant='h4' color='$neutral160'>
						Deseja apagar a pasta?
					</Title>
					<div style={{ display: 'flex', gap: '26px', marginTop: '34px' }}>
						<Button onClick={handleDeleteFolderNotebook}>Apagar</Button>
						<Button
							outlined
							onClick={() => {
								setOpenModalDeleteFolderNotebookClient(false)
							}}
						>
							Cancelar
						</Button>
					</div>
				</div>
			</ModalBase>

			<ModalBase
				title='Mover Caderno'
				open={openModalNotebookInFolder}
				onOpenChange={(e) => {
					resetNotebookInFolder()
					setOpenModalNotebookInFolder(e)
				}}
			>
				<div
					style={{ display: 'flex', flexDirection: 'column', width: '100%' }}
				>
					<form
						onSubmit={onSubmitNotebookInFolder}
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
								setValueNotebookInFolder('folderId', Number(e.value))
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
							{notebookInFolderID ? (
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
