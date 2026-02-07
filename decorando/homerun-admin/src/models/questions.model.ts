export type ListQuestionsResponse = {
	data: [
		{
			id: string
			title: string
			questionsExams: [
				{
					id: string
					questionId: string
					mockId: string
					position: string
				}
			]
			commentsCount: string
			remindersCount: string
			correctCount: string
			incorrectCount: string
			lastResponse: string
		}
	]
}

export type ListMockQuestionsResponse = {
	data: Array<{
		description: string
		id: number
		position: number
		title: string
	}>
}

export interface ListQuestionsRequest {
	id?: string
	page?: number
	search?: string
	orderByName?: 'asc' | 'desc'
}

export interface ShowQuestionsResponse {
	id: number
	name: string
	position: number
	createdAt: string
	updatedAt: string
	classes: [
		{
			id: string
			name: string
			period: string
			pdf: string
			question: string
			general: string
			collaborative: string
			isPaid: string
			showExpiration: string
			expirationMessage: string
			createdAt: string
			updatedAt: string
		}
	]
}

export interface AddQuestionsRequest {
	questionIds: number[]
	mockExamId?: string
}

export interface OrderQuestionRequest {
	questionId?: number
	mockExamId?: number
	newPosition?: number
}

export type InitOption = {
	value: number | string
	id: number
	name: string
}

export type FilterType = {
	id: number
	name: string
	typeId: number
	value: number | string
}

export interface AllFilterResponse {
	years: Array<FilterType>
	disciplines: Array<FilterType>
	roles: Array<FilterType>
	juries: Array<FilterType>
	institutions: Array<FilterType>
	articles: Array<FilterType>
}
export interface FilterMatterResponse {
	data: Array<InitOption>
}

export type InitOptionsFilterResponse = {
	articles: Array<InitOption>
	disciplines: Array<InitOption>
	institutions: Array<InitOption>
	materId?: Array<InitOption>
	subMaterId?: Array<InitOption>
	juries: Array<InitOption>
	roles: Array<InitOption>
	years: Array<InitOption>
}

export type StateProps = {
	id: number | string
	name: string
	value?: number | string
}

export type FilterStateProps = {
	disciplines: Array<StateProps>
	materId: Array<StateProps>
	subMaterId: Array<StateProps>
	year: Array<StateProps>
	office: Array<StateProps>
	juries: Array<StateProps>
	institutions: Array<StateProps>
}

type QuestionIds = {
	discipline: string
	matter: string
	submatter: string
	year: string
	jury: string
	institution: string
	position: string
	limit?: string | number | object
}

export type ReportQuestionsRequest = {
	startDate: string
	endDate: string
}
export type ReportQuestionsResponse = Array<{
	id: string
	name: string
	email: string
	questions: number
}>

export interface QuestionsRequest {
	page: number
	value: QuestionIds
	search: string
}

export type QuestionsResponse = {
	questions: Array<{
		id: number
		title: string
	}>

	meta: {
		nextPage: number
		perPage: number
		lastPage: number
		total: number
	}
}

export interface FileQuestionsRequest {
	value: QuestionIds
}
