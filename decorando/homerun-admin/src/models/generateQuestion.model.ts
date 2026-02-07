/* eslint-disable @typescript-eslint/no-explicit-any */
import { Meta } from './meta.model'

export type IAQuestions = Array<{
	id: number
	userId: string
	title: string
	description: string
	explanation: string
	isTrue: number
	isAccepted: number
	isFromClient: number
	iaGenerated: number
	reasonRefused: string
	createdAt: string
	updatedAt: string
}>

export interface IAQuestionsResponse {
	data: IAQuestions
	meta: Meta
}

export interface IAQuestionsListRequest {
	page?: number
	limit?: number
	search?: string
}

export interface IAGenerateQuestionResponse {
	submatterIds: number[]
	yearIds?: number[]
	positionIds?: number[]
	juryIds?: number[]
	institutionIds?: number[]
	articleIds?: number[]
	archive: any
	quantity: number
	title?: string
	customPrompt?: string
}

export interface AproveRejectResponse {
	isApproved: boolean
	refuseReason?: string
	questionIds: number[]
}

export interface IAShowQuestionResponse {
	id: number
	userId: string
	title: string
	description: string
	explanation: string
	isTrue: number
	isAccepted: number
	isFromClient: number
	iaGenerated: number
	reasonRefused: string
	createdAt: string
	updatedAt: string
}
