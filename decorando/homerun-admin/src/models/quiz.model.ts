import { MultiValue } from 'react-select'

export interface AddQuizRequest {
	submatterIds: number[] | []
	subSubjectSelect?: MultiValue<{ value: string | number; label: string }>
	yearIds: number[] | []
	yearSelect?: MultiValue<{ value: string | number; label: string }>
	positionIds: number[] | []
	occupationSelect?: MultiValue<{ value: string | number; label: string }>
	juryIds: number[] | []
	bancaSelect?: MultiValue<{ value: string | number; label: string }>
	institutionIds: number[] | []
	institutionSelect?: MultiValue<{ value: string | number; label: string }>
	title: string
	description: string
	explanation: string
	isTrue: boolean
}

export interface UpdateQuizRequest {
	id: number
	submatterIds: number[] | []
	subSubjectSelect?: MultiValue<{ value: string | number; label: string }>
	yearIds: number[] | []
	yearSelect?: MultiValue<{ value: string | number; label: string }>
	positionIds: number[] | []
	occupationSelect?: MultiValue<{ value: string | number; label: string }>
	juryIds: number[] | []
	bancaSelect?: MultiValue<{ value: string | number; label: string }>
	institutionIds: number[] | []
	institutionSelect?: MultiValue<{ value: string | number; label: string }>
	title: string
	description: string
	explanation: string
	isTrue: boolean
}

export interface OrderQuestionRequest {
	questionId: number
	submatterId: number
	newPosition: number
}
