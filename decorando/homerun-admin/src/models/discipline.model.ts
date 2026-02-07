import { Meta } from './meta.model'

export type DisciplineList = Array<{
	id: number
	name: string
	position: number
	createdAt: string
	updatedAt: string
}>

export type SubjectList = Array<{
	id: string
	name: string
	position: number
	disciplineId: number
	total: number
	createdAt: string
	updatedAt: string
}>

export type SubSubjectList = Array<{
	id: number
	name: string
	position: number
	matterId: number
	createdAt: string
	updatedAt: string
}>

export type QuizList = Array<{
	id: string
	title: string
	description: {
		formated: string
		html: string
	}
	explanation: string
	isTrue: number
	isAccepted: number
	isFromClient: number
	reasonRefused: null
	createdAt: string
	updatedAt: string
	subMatters: [
		{
			id: string
			name: string
			position: number
			matterId: number
			createdAt: string
			updatedAt: string
		}
	]
	commentsCount: null
	remindersCount: null
	correctCount: null
	incorrectCount: null
	lastResponse: number
	position: number
}>

export interface ListDisciplineResponse {
	data: DisciplineList
	meta: Meta
}

export interface ListSubjectResponse {
	data: SubjectList
	meta: Meta
}

export interface ListSubSubjectResponse {
	data: SubSubjectList
	meta: Meta
}

export interface ListQuizResponse {
	data: QuizList
	meta: Meta
}

export interface ListDisciplineRequest {
	page?: number
	search?: string
	limit?: number
	orderByName?: 'asc' | 'desc'
}

export interface ShowDisciplineResponse {
	id: number
	name: string
	position: number
	createdAt: string
	updatedAt: string
}

export interface ShowSubjectResponse {
	id: string
	name: string
	position: number
	disciplineId: number
	createdAt: string
	updatedAt: string
}

export interface ShowSubSubjectResponse {
	id: string
	name: string
	position: number
	subjectId: number
	createdAt: string
	updatedAt: string
}

export interface ShowQuizResponse {
	id: number
	title: string
	description: string
	explanation: string
	isTrue: number
	isAccepted: number
	isFromClient: number
	reasonRefused: null
	createdAt: string
	updatedAt: string
	subMatters: [
		{
			id: number
			name: string
			position: number
			matterId: number
			createdAt: string
			updatedAt: string
			matter: {
				id: number
				matterId: number
				name: string
				position: number
				createdAt: string
				updatedAt: string
				discipline: {
					id: number
					name: string
					position: number
					createdAt: string
					updatedAt: string
				}
			}
		}
	]
	filters: {
		yearFilters: [
			{
				id: number
				name: string
				typeId: number
				createdAt: string
				updatedAt: string
			}
		]
		positionFilters: [
			{
				id: number
				name: string
				typeId: number
				createdAt: string
				updatedAt: string
			}
		]
		juryFilters: [
			{
				id: number
				name: string
				typeId: number
				createdAt: string
				updatedAt: string
			}
		]
		institutionFilters: [
			{
				id: number
				name: string
				typeId: number
				createdAt: string
				updatedAt: string
			}
		]
		articleFilters: []
	}
}

export interface ListSubjectRequest {
	disciplineId?: string
	page?: number
	search?: string
}

export interface ListSubSubjectRequest {
	matterId: string
	page?: number
	search?: string
}

export interface ListQuizRequest {
	submatterId: string
	page?: number
	search?: string
}

export interface AddDisciplineRequest {
	name: string
}

// Update
export interface UpdateDisciplineRequest {
	id: number
	name: string
}

export interface UpdateSubjectRequest {
	id: number
	name: string
	disciplineId?: string
}

export interface UpdateSubSubjectRequest {
	id: number
	name: string
	subjectId?: string
}
