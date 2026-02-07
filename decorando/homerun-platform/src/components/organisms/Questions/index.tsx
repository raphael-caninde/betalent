import React, { useState, useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, useSearchParams } from 'react-router-dom'

/* teste */
import { successMessages } from '@/constants/feedbackMessages'
import {
	commentFilterOptions,
	statusFilterOptions,
} from '@/constants/filterQuestions'
import {
	AutocompleteBase,
	Paragraph,
	SelectBase,
	Tags,
	Title,
	TagsActions,
	Button,
	ModalBase,
	Input,
	MenuQuestions,
	SideModalBase,
	FilterButton,
	Loader,
	MenuQuestionsMobile,
} from '@components/atoms'
import RedLoader from '@components/atoms/JsonLottie/RedLoader.json'
import { FormNewNotebookValue } from '@components/atoms/QuestionNotebook'
import { Question, QuestionPrint } from '@components/molecules'
import { Dismiss20Regular, Save24Regular } from '@fluentui/react-icons'
import { CookieStorage } from '@helpers'
import { yupResolver } from '@hookform/resolvers/yup'
import { useIsMobile, usePrintQuestion } from '@hooks'
import useQuestions from '@hooks/useQuestion'
import {
	InitOptionsFilterResponse,
	QuestionType,
} from '@models/questions.model'
import { newFilterClientSchema } from '@schemas/filters/filters.schema'
import { dashboardAPI } from '@services/DashboardAPI'
import { filterAPI } from '@services/FiltersAPI'
import { questionsAPI } from '@services/QuestionsAPI'
import { modalCreators } from '@store/ducks/modal'
import { notificationCreators } from '@store/ducks/notification'
import { useAppDispatch, useAppSelector } from '@store/hooks'
import Lottie from 'lottie-react'

import { questionsStyles } from './style'

const {
	container,
	title,
	gridFilter,
	tagRow,
	tagsContainer,
	ContainerActionsFilter,
	containerActions,
	containerActionsMobile,
	buttonSave,
	buttonClear,
	containerButtonNextPage,
	ContainerFocus,
	buttonsFocus,
	containerPrint,
	filterSideMenu,
	tagsSideMenu,
	buttonSideMenu,
} = questionsStyles

export const Questions = () => {
	const [initOptions, setInitOptions] = useState<InitOptionsFilterResponse>({
		articles: [],
		disciplines: [],
		institutions: [],
		materId: [],
		subMaterId: [],
		juries: [],
		roles: [],
		status: [],
		years: [],
	})
	const [optionsFilterClient, setOptionsFilterClient] = useState<
		{ value: number; label: string }[]
	>([])
	const [questions, setQuestions] = useState<Array<QuestionType>>([])
	const [pageFocusMode, setPageFocusMode] = useState(1)
	const [openModalCreateFilter, setOpenModalCreateFilter] = useState(false)
	const [openMenufilter, setOpenMenuFilter] = useState(false)
	const [totalQuestions, setTotalQuestions] = useState<number>(0)
	const [seed, setSeed] = useState<string | null>(null)

	const { premium } = useAppSelector((state) => state)
	const isFree = !premium.value

	const navigation = useNavigate()

	const {
		setValues,
		values,
		clearFilter,
		handleFilterNextPage,
		dataQuestions,
		isSuccessQuestions,
		isLoadingQuestions,
		getQuestions,
	} = useQuestions()

	const [GetAllOptionsFilter, { isSuccess, data }] =
		questionsAPI.useGetAllOptionsFilterMutation()

	const [getOptionsMatter, { data: dataMatter, isSuccess: isSuccessMatter }] =
		questionsAPI.useGetOptionMatterMutation()

	const [
		getOptionsSubMatter,
		{ data: dataSubMatter, isSuccess: isSuccessSubMatter },
	] = questionsAPI.useGetOptionSubMatterMutation()

	const [
		getAllFilterClient,
		{ data: dataAllFilterClient, isSuccess: isSuccessAllFilterClient },
	] = filterAPI.useGetAllFilterClientMutation()

	const [
		getOneClientFilter,
		{ data: dataOneClientFilter, isSuccess: isSuccessOneClientFilter },
	] = filterAPI.useGetOneFilterClientMutation()

	const [
		createFilter,
		{
			data: dataCreateFilter,
			isSuccess: isSuccessCreateFilter,
			isLoading: isLoadingCreateFilter,
		},
	] = filterAPI.usePostCreateFilterMutation()

	const { data: userInfo } = dashboardAPI.useListMeQuery()

	const cookiesStorage = new CookieStorage()

	const isMobile = useIsMobile()
	const dispatch = useAppDispatch()

	const [searchParams, setSearchParams] = useSearchParams()

	const componentRef = useRef<HTMLDivElement>(null)
	const { handlePrint } = usePrintQuestion({
		componentRef,
		setQuestions,
		questions,
	})

	const {
		register: registerCreateFilter,
		reset: resetCreateFilter,
		handleSubmit: handleSubmitCreateFilter,
		formState: { errors: errorsCreateFilter },
	} = useForm<FormNewNotebookValue>({
		resolver: yupResolver(newFilterClientSchema),
	})

	const onSubmitCreateFilter = handleSubmitCreateFilter((payload) => {
		createFilter({
			name: payload.name,
			filters: {
				discipline: values?.disciplines.map((value) => value.id),
				matter: values?.materId.map((value) => value.id),
				submatter: values.subMaterId.map((value) => value.id),
				year: values.year.map((value) => value.id),
				position: values.office.map((value) => value.id),
				jury: values.juries.map((value) => value.id),
				institution: values.institutions.map((value) => value.id),
				article: [],
			},
		})
	})

	const handleFilter = () => {
		setQuestions([])
		setPageFocusMode(1)
		getQuestions()
		setSeed(null)
	}

	const handleFilterClear = () => {
		setQuestions([])
		setPageFocusMode(1)
		clearFilter()
		setSearchParams('')
		setTotalQuestions(0)
		getQuestions(true)
		setSeed(null)
	}

	useEffect(() => {
		const filterParams = searchParams.get('filter')

		if (filterParams === null) {
			getQuestions()
		}

		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [])

	useEffect(() => {
		GetAllOptionsFilter()
		getAllFilterClient()
	}, [GetAllOptionsFilter, getAllFilterClient])

	useEffect(() => {
		if (isSuccess && data) {
			setInitOptions(data)
		}
	}, [isSuccess, data])

	useEffect(() => {
		if (values.disciplines.length > 0) {
			getOptionsMatter(values.disciplines.map((value) => value.id).join(','))
		}
	}, [values.disciplines, getOptionsMatter])

	useEffect(() => {
		if (isSuccessMatter && dataMatter) {
			setInitOptions((prevState) => ({
				...prevState,
				materId: dataMatter.data,
			}))

			const filterParams = searchParams.get('filter')

			if (filterParams) {
				const params = JSON.parse(filterParams)

				if (params?.matter.length > 0) {
					setValues((prev) => ({
						...prev,
						materId: dataMatter.data.filter(
							(matter: { id: number; name: string }) =>
								params?.matter.includes(matter.id)
						),
					}))
				}
			}
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isSuccessMatter, dataMatter])

	useEffect(() => {
		if (values.materId.length > 0) {
			getOptionsSubMatter(values.materId.map((value) => value.id).join(','))
		}
	}, [values.materId, getOptionsSubMatter])

	useEffect(() => {
		if (isSuccessSubMatter && dataSubMatter) {
			setInitOptions((prevState) => ({
				...prevState,
				subMaterId: dataSubMatter.data,
			}))

			const filterParams = searchParams.get('filter')

			if (filterParams) {
				const params = JSON.parse(filterParams)

				if (params?.submatter.length > 0) {
					setValues((prev) => ({
						...prev,
						subMaterId: dataSubMatter.data.filter(
							(subMatter: { id: number; name: string }) =>
								params?.submatter.includes(subMatter.id)
						),
					}))
				}
			}
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isSuccessSubMatter, dataSubMatter])

	useEffect(() => {
		if (initOptions.disciplines.length > 0) {
			const filterParams = searchParams.get('filter')

			if (filterParams) {
				const params = JSON.parse(filterParams)

				if (
					params?.discipline.length > 0 ||
					params?.jury.length > 0 ||
					params?.position.length > 0 ||
					params?.year.length > 0 ||
					params?.institution.length > 0
				) {
					setValues((prev) => ({
						...prev,
						disciplines: initOptions?.disciplines?.filter(
							(discipline: { id: number; name: string }) =>
								params?.discipline.includes(discipline.id)
						),
						articles: initOptions?.articles?.filter(
							(articles: { id: number; name: string }) =>
								params?.articles.includes(articles.id)
						),
						institutions: initOptions?.institutions?.filter(
							(institution: { id: number; name: string }) =>
								params?.institution.includes(institution.id)
						),
						juries: initOptions?.juries?.filter(
							(jurie: { id: number; name: string }) =>
								params?.jury.includes(jurie.id)
						),
						year: initOptions?.years?.filter(
							(year: { id: number; name: string }) =>
								params?.year.includes(year.id)
						),
						office: initOptions?.roles?.filter(
							(role: { id: number; name: string }) =>
								params?.position.includes(role.id)
						),
					}))
				}
			}
		}

		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [initOptions?.disciplines])

	const prevQuestRef = useRef(values.quest)
	const prevModeRef = useRef(values.mode)
	const prevCommentRef = useRef(values.comment)

	useEffect(() => {
		if (
			values.disciplines.length > 0 ||
			values.juries.length > 0 ||
			values.office.length > 0 ||
			values.year.length > 0 ||
			values.institutions.length > 0 ||
			prevQuestRef.current !== values.quest ||
			prevModeRef.current !== values.mode ||
			prevCommentRef.current !== values.comment
		) {
			handleFilter()
			prevQuestRef.current = values.quest
			prevModeRef.current = values.mode
			prevCommentRef.current = values.comment
		}

		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [values])

	useEffect(() => {
		if (isSuccessQuestions && dataQuestions) {
			setQuestions((item) => {
				if (item.length > 0) {
					return [...item, ...dataQuestions.questions[0]]
				}

				return dataQuestions.questions[0]
			})
			setTotalQuestions(dataQuestions.questionTotal)
			setSeed(dataQuestions.seed)
		}
	}, [isSuccessQuestions, dataQuestions])

	useEffect(() => {
		if (isSuccessAllFilterClient && dataAllFilterClient) {
			setOptionsFilterClient(
				dataAllFilterClient.filters?.map((item) => {
					return { value: item.id, label: item.name }
				})
			)
		}
	}, [isSuccessAllFilterClient, dataAllFilterClient])

	useEffect(() => {
		if (isSuccessCreateFilter && dataCreateFilter) {
			resetCreateFilter()
			setOpenModalCreateFilter(false)
			getAllFilterClient()
			dispatch(notificationCreators.show(successMessages.createdFilter))
		}
	}, [
		isSuccessCreateFilter,
		dataCreateFilter,
		resetCreateFilter,
		dispatch,
		getAllFilterClient,
	])

	useEffect(() => {
		if (values.filterSaved && values?.filterSaved?.value) {
			getOneClientFilter(Number(values?.filterSaved?.value))
		}
	}, [values.filterSaved, getOneClientFilter])

	useEffect(() => {
		if (isSuccessOneClientFilter && dataOneClientFilter) {
			const params = dataOneClientFilter.filters

			navigation(
				`/vade-mecum-de-questoes?filter=${JSON.stringify(
					dataOneClientFilter.filters
				)}`
			)

			setValues((prev) => ({
				...prev,
				disciplines: initOptions?.disciplines?.filter(
					(discipline: { id: number; name: string }) =>
						params?.discipline.includes(discipline.id)
				),
				articles: initOptions?.articles?.filter(
					(articles: { id: number; name: string }) =>
						params?.article.includes(articles.id)
				),
				institutions: initOptions?.institutions?.filter(
					(institution: { id: number; name: string }) =>
						params?.institution.includes(institution.id)
				),
				juries: initOptions?.juries?.filter(
					(jurie: { id: number; name: string }) =>
						params?.jury.includes(jurie.id)
				),
				year: initOptions?.years?.filter((year: { id: number; name: string }) =>
					params?.year.includes(year.id)
				),
				office: initOptions?.roles?.filter(
					(role: { id: number; name: string }) =>
						params?.position.includes(role.id)
				),
			}))
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isSuccessOneClientFilter, dataOneClientFilter])

	const verifyPhoneModal =
		cookiesStorage.get('phoneModalPostpone') ||
		cookiesStorage.get('closePhoneModal')

	useEffect(() => {
		if (userInfo && !verifyPhoneModal && !userInfo?.phone) {
			dispatch(
				modalCreators.openModal({
					name: 'editPhone',
					modalInfo: userInfo,
				})
			)
		}
	}, [verifyPhoneModal, dispatch, userInfo])

	return (
		<div className={container()}>
			<div>
				<div className={title()}>
					<Title variant='h1' color='$neutral160'>
						Vade Mecum de Questões
					</Title>
					{/* <div className={buttons()}>
						<SelectBase
							name='filterSaved'
							onChange={setValues}
							placeholder='Selecione um filtro salvo'
							options={[
								{ value: 'value', label: 'label' },
								{ value: 'value2', label: 'label2' },
							]}
						/>
					</div> */}
				</div>
			</div>

			{!isMobile && (
				<div className={gridFilter()}>
					<SelectBase
						name='filterSaved'
						onChange={setValues}
						placeholder='Selecione um filtro salvo'
						options={optionsFilterClient}
						selectedValue={values.filterSaved}
					/>
					<AutocompleteBase
						name='disciplines'
						onChange={setValues}
						placeholder='Código/Lei'
						selectedText='Código/Lei'
						options={initOptions.disciplines}
						selectedValue={values.disciplines}
					/>
					<AutocompleteBase
						name='materId'
						onChange={setValues}
						placeholder='Assunto'
						selectedText='Assunto'
						options={initOptions.materId}
						selectedValue={values.materId}
					/>
					<AutocompleteBase
						name='subMaterId'
						onChange={setValues}
						placeholder='SubAssunto'
						selectedText='SubAssunto'
						options={initOptions.subMaterId}
						selectedValue={values.subMaterId}
					/>
					<AutocompleteBase
						name='year'
						onChange={setValues}
						placeholder='Ano'
						selectedText='Ano'
						options={initOptions.years}
						selectedValue={values.year}
						disabled={isFree}
					/>
					<AutocompleteBase
						name='office'
						onChange={setValues}
						placeholder='Cargo'
						selectedText='Cargo'
						options={initOptions.roles}
						selectedValue={values.office}
						disabled={isFree}
					/>
					<AutocompleteBase
						name='juries'
						onChange={setValues}
						placeholder='Banca'
						selectedText='Banca'
						options={initOptions.juries}
						selectedValue={values.juries}
						disabled={isFree}
					/>
					<AutocompleteBase
						name='institutions'
						onChange={setValues}
						placeholder='Instituição'
						selectedText='Instituição'
						options={initOptions.institutions}
						selectedValue={values.institutions}
						disabled={isFree}
					/>
				</div>
			)}

			{!isMobile && (
				<div className={tagsContainer()}>
					<div className={tagRow()}>
						<Paragraph paragraphType='p2' css={{ color: '$neutral90' }}>
							Comentários:
						</Paragraph>
						<Tags
							name='comment'
							value={values.comment}
							onChange={setValues}
							options={commentFilterOptions}
						/>
					</div>
					<div className={tagRow()}>
						<Paragraph paragraphType='p2' css={{ color: '$neutral90' }}>
							Questões:
						</Paragraph>
						<Tags
							name='quest'
							value={values.quest}
							onChange={setValues}
							options={statusFilterOptions}
							disabled={isFree}
						/>
					</div>
					<div className={tagRow()}>
						<Paragraph paragraphType='p2' css={{ color: '$neutral90' }}>
							Modo:
						</Paragraph>
						<Tags
							name='mode'
							value={values.mode}
							onChange={setValues}
							options={[
								{ value: 'random', label: 'Aleatório' },
								{ value: 'order', label: 'Ordenado' },
							]}
						/>
					</div>

					<ContainerActionsFilter
						filter={
							values.disciplines.length > 0 ||
							values.materId.length > 0 ||
							values.subMaterId.length > 0 ||
							values.year.length > 0 ||
							values.office.length > 0 ||
							values.juries.length > 0 ||
							values.institutions.length > 0
						}
					>
						<TagsActions
							title='Código/Lei'
							name='disciplines'
							options={values.disciplines}
							onClose={setValues}
						/>
						<TagsActions
							title='Assunto'
							name='materId'
							options={values.materId}
							onClose={setValues}
						/>
						<TagsActions
							title='SubAssunto'
							name='subMaterId'
							options={values.subMaterId}
							onClose={setValues}
						/>
						<TagsActions
							title='Ano'
							name='year'
							options={values.year}
							onClose={setValues}
						/>
						<TagsActions
							title='Cargo'
							name='office'
							options={values.office}
							onClose={setValues}
						/>
						<TagsActions
							title='Banca'
							name='juries'
							options={values.juries}
							onClose={setValues}
						/>
						<TagsActions
							title='Instituição'
							name='institutions'
							options={values.institutions}
							onClose={setValues}
						/>

						<div className={containerActions()}>
							<button
								className={buttonSave()}
								type='button'
								onClick={() => {
									setOpenModalCreateFilter(true)
								}}
							>
								<Save24Regular /> Salvar filtro
							</button>
							<button
								className={buttonClear()}
								type='button'
								onClick={handleFilterClear}
							>
								{isLoadingQuestions ? (
									<div style={{ maxWidth: '30px' }}>
										<Lottie animationData={RedLoader} loop />
									</div>
								) : (
									<Dismiss20Regular />
								)}
								Limpar filtro
							</button>
							<Button
								onClick={handleFilter}
								loading={isLoadingQuestions}
								css={{ maxWidth: '225px' }}
							>
								Filtrar questões
							</Button>
						</div>
					</ContainerActionsFilter>

					<MenuQuestions
						questions={questions}
						numberQuestions={isSuccessQuestions ? totalQuestions : 0}
						setFilter={setValues}
						values={values}
						handlePrint={handlePrint}
					/>
				</div>
			)}

			{isMobile && (
				<>
					<div className={containerActionsMobile()}>
						<FilterButton
							onClick={() => {
								setOpenMenuFilter(true)
							}}
							css={{ maxWidth: '161px' }}
						>
							Filtrar
						</FilterButton>
					</div>

					<MenuQuestionsMobile
						questions={questions}
						setFilter={setValues}
						values={values}
						handlePrint={handlePrint}
						numberQuestions={isSuccessQuestions ? totalQuestions : 0}
					/>
				</>
			)}

			{isMobile && isLoadingQuestions && <Loader />}

			{values?.readingMode.value === 1 ? (
				<div style={{ marginTop: '40px' }}>
					{questions.length > 0 &&
						questions.map((value, index) => (
							<Question
								value={value}
								key={index}
								index={index + 1}
								setValue={setQuestions}
							/>
						))}

					{questions && questions.length > 0 && (
						<div className={containerButtonNextPage()}>
							<Button
								onClick={() => handleFilterNextPage(seed)}
								loading={isLoadingQuestions}
								disabled={
									questions.length === totalQuestions || isLoadingQuestions
								}
							>
								Carregar mais
							</Button>
						</div>
					)}
				</div>
			) : (
				<div style={{ marginTop: '40px' }}>
					{questions.length > 0 &&
						questions.map((value, index) => (
							<ContainerFocus key={index} open={pageFocusMode === index + 1}>
								<Question
									value={value}
									index={index + 1}
									setValue={setQuestions}
								/>
							</ContainerFocus>
						))}

					{questions.length > 0 && (
						<div className={buttonsFocus()}>
							<Button
								outlined
								css={{ maxWidth: '159px' }}
								disabled={pageFocusMode <= 1}
								onClick={() => {
									setPageFocusMode((prev) => {
										if (prev > 1) {
											return prev - 1
										}

										return prev
									})
								}}
							>
								Anterior
							</Button>
							<Button
								outlined
								css={{ maxWidth: '159px' }}
								onClick={() => {
									if (pageFocusMode >= questions.length) {
										handleFilterNextPage()
									} else {
										setPageFocusMode((prev) => prev + 1)
									}
								}}
								disabled={pageFocusMode > questions.length}
							>
								Próximo
							</Button>
						</div>
					)}
				</div>
			)}

			<div className={containerPrint()}>
				<div ref={componentRef}>
					<img alt='logo' src='/assets/svg/logo.svg' />

					{questions.length > 0 &&
						questions.map((value, index) => (
							<QuestionPrint value={value} key={index} index={index + 1} />
						))}
				</div>
			</div>

			<ModalBase
				title='Criar filtro'
				open={openModalCreateFilter}
				onOpenChange={setOpenModalCreateFilter}
				variant='checkBlue'
			>
				<form onSubmit={onSubmitCreateFilter} style={{ width: '100%' }}>
					<Input
						placeholder='Digite o nome do filtro...'
						error={errorsCreateFilter.name?.message}
						{...registerCreateFilter('name')}
						css={{ marginBottom: '34px', marginTop: '32px' }}
					/>
					<div style={{ display: 'flex', gap: '26px', marginTop: '34px' }}>
						<Button
							loading={isLoadingCreateFilter}
							disabled={isLoadingCreateFilter}
						>
							Salvar
						</Button>
						<Button
							outlined
							onClick={() => {
								setOpenModalCreateFilter(!openModalCreateFilter)
								resetCreateFilter()
							}}
						>
							Cancelar
						</Button>
					</div>
				</form>
			</ModalBase>

			<SideModalBase
				name='Filtros'
				open={openMenufilter}
				setOpen={setOpenMenuFilter}
			>
				<>
					<div className={filterSideMenu()}>
						<SelectBase
							name='filterSaved'
							onChange={setValues}
							placeholder='Selecione um filtro salvo'
							options={optionsFilterClient}
							selectedValue={values.filterSaved}
						/>
						<AutocompleteBase
							name='disciplines'
							onChange={setValues}
							placeholder='Código/Lei'
							selectedText='Código/Lei'
							options={initOptions.disciplines}
							selectedValue={values.disciplines}
						/>
						<AutocompleteBase
							name='materId'
							onChange={setValues}
							placeholder='Assunto'
							selectedText='Assunto'
							options={initOptions.materId}
							selectedValue={values.materId}
						/>
						<AutocompleteBase
							name='subMaterId'
							onChange={setValues}
							placeholder='SubAssunto'
							selectedText='SubAssunto'
							options={initOptions.subMaterId}
							selectedValue={values.subMaterId}
						/>
						<AutocompleteBase
							name='year'
							onChange={setValues}
							placeholder='Ano'
							selectedText='Ano'
							options={initOptions.years}
							selectedValue={values.year}
						/>
						<AutocompleteBase
							name='office'
							onChange={setValues}
							placeholder='Cargo'
							selectedText='Cargo'
							options={initOptions.roles}
							selectedValue={values.office}
							disabled={isFree}
						/>
						<AutocompleteBase
							name='juries'
							onChange={setValues}
							placeholder='Banca'
							selectedText='Banca'
							options={initOptions.juries}
							selectedValue={values.juries}
							disabled={isFree}
						/>
						<AutocompleteBase
							name='institutions'
							onChange={setValues}
							placeholder='Instituição'
							selectedText='Instituição'
							options={initOptions.institutions}
							selectedValue={values.institutions}
							disabled={isFree}
						/>
					</div>
					<div className={tagsSideMenu()}>
						<TagsActions
							title='Código/Lei'
							name='disciplines'
							options={values.disciplines}
							onClose={setValues}
						/>
						<TagsActions
							title='Assunto'
							name='materId'
							options={values.materId}
							onClose={setValues}
						/>
						<TagsActions
							title='SubAssunto'
							name='subMaterId'
							options={values.subMaterId}
							onClose={setValues}
						/>
						<TagsActions
							title='Ano'
							name='year'
							options={values.year}
							onClose={setValues}
						/>
						<TagsActions
							title='Cargo'
							name='office'
							options={values.office}
							onClose={setValues}
						/>
						<TagsActions
							title='Banca'
							name='juries'
							options={values.juries}
							onClose={setValues}
						/>
						<TagsActions
							title='Instituição'
							name='institutions'
							options={values.institutions}
							onClose={setValues}
						/>
					</div>
					<div className={tagsSideMenu()}>
						<div className={tagRow()}>
							<Paragraph paragraphType='p2' css={{ color: '$neutral90' }}>
								Comentários:
							</Paragraph>
							<Tags
								name='comment'
								value={values.comment}
								onChange={setValues}
								options={commentFilterOptions}
							/>
						</div>
						<div className={tagRow()}>
							<Paragraph paragraphType='p2' css={{ color: '$neutral90' }}>
								Questões:
							</Paragraph>
							<Tags
								name='quest'
								value={values.quest}
								onChange={setValues}
								options={statusFilterOptions}
								disabled={isFree}
							/>
						</div>
						<div className={tagRow()}>
							<Paragraph paragraphType='p2' css={{ color: '$neutral90' }}>
								Modo:
							</Paragraph>
							<Tags
								name='mode'
								value={values.mode}
								onChange={setValues}
								options={[
									{ value: 'random', label: 'Aleatório' },
									{ value: 'order', label: 'Ordenado' },
								]}
							/>
						</div>

						<button
							className={buttonSave()}
							type='button'
							onClick={() => {
								setOpenMenuFilter(false)
								setOpenModalCreateFilter(true)
							}}
						>
							<Save24Regular /> Salvar filtro
						</button>
					</div>

					<div className={buttonSideMenu()}>
						<Button
							onClick={() => {
								handleFilter()
								setOpenMenuFilter(false)
							}}
							loading={isLoadingQuestions}
						>
							Filtrar
						</Button>
						<Button outlined onClick={clearFilter}>
							Limpar filtro
						</Button>
					</div>
				</>
			</SideModalBase>
		</div>
	)
}
