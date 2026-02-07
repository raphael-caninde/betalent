import React, { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'

import {
	BreadCrumb,
	Button,
	Loader,
	MenuQuestions,
	MenuQuestionsMobile,
	Title,
} from '@components/atoms'
import { Question, QuestionPrint } from '@components/molecules'
import { questionsStyles } from '@components/organisms/Disciplines/Questions/style'
import { useIsMobile, usePrintQuestion } from '@hooks'
import { FilterStateProps } from '@hooks/useQuestion'
import { QuestionType } from '@models/questions.model'
import { simulatedAPI } from '@services/SimulatedAPI'

import { SimulateStyles } from '../style'

const { containerPrint } = questionsStyles

const { container, title, ContainerFocus, buttonsFocus } = SimulateStyles

export type SelectWeek = {
	selectWeek: { label: string; value: string }
}

export const SimulateTest = () => {
	const [testQuestions, setTestQuestions] = useState<Array<QuestionType>>([])
	const [pageFocusMode, setPageFocusMode] = useState(1)
	const [filter, setFilter] = useState<FilterStateProps>({
		filterSaved: {},
		disciplines: [],
		materId: [],
		subMaterId: [],
		year: [],
		office: [],
		juries: [],
		institutions: [],
		comment: 'value',
		quest: 'all',
		mode: 'value',
		readingMode: { value: 1, label: 'Modo scroll' },
		QuestionsSolve: { value: '50', label: 'Questões a resolver:  50' },
	})
	const [questionsAnswered, setQuestionsAnswered] = useState(0)

	const [getQuestionsSimulate, { data, isSuccess, isLoading }] =
		simulatedAPI.useGetQuestionsSimulateMutation()

	const { id } = useParams()

	const isMobile = useIsMobile()
	const componentRef = useRef<HTMLDivElement>(null)
	const { handlePrint } = usePrintQuestion({
		componentRef,
		setQuestions: setTestQuestions,
		questions: testQuestions,
	})

	useEffect(() => {
		getQuestionsSimulate(String(id))
	}, [getQuestionsSimulate, id])

	useEffect(() => {
		if (isSuccess && data) {
			setTestQuestions(data.mockQuestions)
		}
	}, [data, isSuccess])

	useEffect(() => {
		setQuestionsAnswered(testQuestions.filter((item) => item?.feedback).length)
	}, [testQuestions])

	return (
		<div className={container()}>
			<div>
				<BreadCrumb
					buttonReturn
					locations={
						data?.mockExam.name
							? [
									{ name: 'Simulados', link: '/simulados' },
									{
										name: data?.mockExam.name,
										link: `/simulados/${data.mockExam.categoryId}`,
									},
									{ name: 'Teste', link: '/simulados' },
							  ]
							: []
					}
				/>

				<div className={title()}>
					<Title variant='h1' color='$neutral160'>
						Treino
					</Title>
				</div>
			</div>

			{!isMobile && (
				<MenuQuestions
					questions={testQuestions}
					setFilter={setFilter}
					values={filter}
					handlePrint={handlePrint}
					questionsAnswered={questionsAnswered}
					stopwatchTimer={testQuestions && testQuestions?.length > 0}
					isSimulate
				/>
			)}

			{isMobile && (
				<MenuQuestionsMobile
					questions={testQuestions}
					setFilter={setFilter}
					values={filter}
					handlePrint={handlePrint}
					questionsAnswered={questionsAnswered}
					stopwatchTimer={testQuestions && testQuestions?.length > 0}
					isSimulate
				/>
			)}

			<div>
				{isLoading ? (
					<Loader />
				) : (
					<div>
						{filter?.readingMode.value === 1 ? (
							<div style={{ marginTop: '40px' }}>
								{testQuestions.length > 0 &&
									testQuestions.map((value, index) => (
										<div style={{ marginTop: '20px' }} key={index}>
											<Question
												value={value}
												index={index + 1}
												setValue={setTestQuestions}
												showActionbar={false}
												mockID={id}
											/>
										</div>
									))}
							</div>
						) : (
							<div style={{ marginTop: '40px' }}>
								{testQuestions.length > 0 &&
									testQuestions.map((value, index) => (
										<ContainerFocus
											key={index}
											open={pageFocusMode === index + 1}
										>
											<Question
												value={value}
												index={index + 1}
												setValue={setTestQuestions}
												showActionbar={false}
												mockID={id}
											/>
										</ContainerFocus>
									))}

								{testQuestions.length > 0 && (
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
												setPageFocusMode((prev) => prev + 1)
											}}
											disabled={pageFocusMode > testQuestions.length}
										>
											Próximo
										</Button>
									</div>
								)}
							</div>
						)}
					</div>
				)}
			</div>

			<div className={containerPrint()}>
				<div ref={componentRef}>
					<img alt='logo' src='/assets/svg/logo.svg' />

					{testQuestions &&
						testQuestions?.length > 0 &&
						testQuestions?.map((value, index) => (
							<QuestionPrint value={value} key={index} index={index + 1} />
						))}
				</div>
			</div>
		</div>
	)
}
