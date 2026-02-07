import { Meta } from './meta.model'
import { QuestionType } from './questions.model'

export type SimulateType = {
	id: number
	name: string
	createdAt: string
	questionCount: number
	rating: number
}

export interface AllSimulateResponse {
	meta: Meta
	items: Array<SimulateType>
}

export interface AllSimulateResquest {
	page: number
	limit: number
	search?: string
}

export type SimulateWeeksType = {
	id: number
	categoryId: number
	name: string
	position: number
}

export interface WeeksSimulateResponse {
	meta: Meta
	data: Array<SimulateWeeksType>
}

export interface WeeksSimulateResquest {
	page: number
	limit: number
	categoryId: string | number
}

export interface TestSimulateResponse {
	mockExam: {
		id: number
		categoryId: number
		name: string
		position: number
	}
	mockQuestions: Array<QuestionType>
	totalQuestions: number
}

export type AnswerQuestionSimulateRequest = {
	mockExamId: number
	conclusionTime: string
	answers: Array<{
		questionId: number
		answer: boolean | undefined
	}>
}

export type AnswerQuestionSimulateResult = {
	id: 0
	mockResponses: Array<{
		questionId: number
		clientResponse: boolean
		resolutionId: number
		id: number
	}>
}

export type ResultSimulateQuestionType = {
	id: number
	title: string
	description: string
	answerResponse: string
	answerHtml: string
	isTrue: number
	isCorrect: boolean
	clientResponse: number | boolean
}

export type ResultSimulateRequest = {
	mookID: string | number
	resolutionId: string | number
}

export type ResultSimulateResult = {
	title: string
	questions: Array<ResultSimulateQuestionType>
	points: string
	conclusionTime: string
	category: string
	categoryId: number
	createdAt: string
	resolution: number
	globalPoints: number
}

export type RatingRequest = {
	mookID: string | number
}

export type RatingResult = {
	rating: number
}

export type PostRatingRequest = {
	categoryId: string | number
	rating: number
}

export type ResultSimulateHistoric = Array<{
	id: number
	mock_id: number
	client_id: string
	created_at: string
	updated_at: string
	mockExam: {
		id: number
		categoryId: number
		name: string
		position: number
	}
	conclusion_time?: string
	points?: number
}>

export interface AnswerTestSimulateRequest {
	questionId: number
	answer: boolean | undefined
	mockID: string | number
}
