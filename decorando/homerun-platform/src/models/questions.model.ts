export type InitOption = {
	value: number | string
	id: number
	name: string
}

export interface FilterMatterResponse {
	data: Array<InitOption>
}

export type OptionsValues = {
	id: number
	name: string
}

export type InitOptionsFilterResponse = {
	articles: Array<InitOption>
	disciplines: Array<InitOption>
	institutions: Array<InitOption>
	materId: Array<InitOption>
	subMaterId: Array<InitOption>
	juries: Array<InitOption>
	roles: Array<InitOption>
	status: Array<InitOption>
	years: Array<InitOption>
}

export type AllOptionsFilterResponse = {
	years: Array<OptionsValues>
	disciplines: Array<OptionsValues>
	roles: Array<OptionsValues>
	juries: Array<OptionsValues>
	institutions: Array<OptionsValues>
	articles: Array<OptionsValues>
	status: Array<OptionsValues>
	materId?: Array<OptionsValues>
	subMaterId?: Array<OptionsValues>
}

type QuestionIds = {
	discipline: string
	matter: string
	submatter: string
	year: string
	jury: string
	institution: string
	position: string
	article?: string
	status: string
	comment: string
	limit?: string | number | object
	mode?: string
	seed?: string | null | undefined
}

export type QuestionType = {
	id: number
	title: string
	description: string
	commentsCount: number
	remindersCount: number
	incorrectCount: number
	correctCount: number
	lastResponseIncorrect?: number
	feedback?: string
	questionAnswered?: boolean
	isTrue?: number
	notebookResponses?: Array<{
		id: number
		question_id: number
		notebook_id: number
		client_id: string
		client_response: number
		created_at: string
		updated_at: string
	}>
}

export type QuestionExamType = {
	id: number
	title: string
	description: string
	commentsCount: number
	remindersCount: number
	incorrectCount: number
	correctCount: number
	answer?: boolean
	lastResponseIncorrect?: number
	feedback?: string
	questionAnswered?: boolean
	isTrue?: number
	notebookResponses?: Array<{
		id: number
		question_id: number
		notebook_id: number
		client_id: string
		client_response: number
		created_at: string
		updated_at: string
	}>
}

export type ShowNotebookQuestionResponse = {
	notebook: {
		name: string
		questions: number
		date: string
	}
	questions: Array<QuestionType>
}

type QuestionValue = {
	0: Array<QuestionType>
}

export interface QuestionsResponse {
	questions: QuestionValue
	questionTotal: number
	seed: string
}

export interface QuestionsRequest {
	page: number
	value: QuestionIds
}

export interface AnswerQuestionRequest {
	questionId: number
	clientResponse: boolean | undefined
}

export interface AnswerQuestionResponse {
	answerHtml: string
	answerResponse: string
	isCorrect: boolean
	blackFridayModal: boolean
	showCorrectQuestionsPopup: boolean
	questionId: number
}

type QuestionComment = {
	message: string
	readed: number | boolean
	accepted: number | boolean
	userName: string
	response: string
	userUrl: string
	id: number
	date: string
	fromLoggedUser: number
}

export interface AllCommentsResponse {
	comments: Array<QuestionComment>
}

type QuestionHistoric = {
	id: number
	createdAt: string
	clientResponse: number
	isCurrent: number
	isCorrect: number
}

export interface AllHistoricResponse {
	questions: Array<QuestionHistoric>
}

type QuestionStatistcs = {
	date: string
	total: number
	correct: number
}

export interface AllStatistcQuestionResponse {
	statistics: Array<QuestionStatistcs>
	incorrectCount: number
	correctCount: number
}

export interface CommentQuestionRequest {
	questionId: number
	message: string
}

type QuestionReminder = {
	date: string
	message: string
	id: number
}

export interface AllReminderQuestionResponse {
	reminders: Array<QuestionReminder>
}

export interface ReminderQuestionResquest {
	questionId: number
	message: string
}

export interface ReportErrorQuestionResquest {
	questionId: number
	message: string
	errorType?: string
	answerWrong: boolean
	appVersion: string
	osVersion: string
}

export interface PrintQuestion {
	id: number
	title: string
	description: string
	explanation: string
}
