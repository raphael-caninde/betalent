import { Meta } from './meta.model'

export interface TrackingResponse {
	meta: Meta
	mockCategory: Array<{
		id: number
		name: 'string'
		isFree: number
	}>
}

export interface TrackingRequest {
	clientId: string
	action:
		| 'questionCTA'
		| 'mockCTA'
		| 'classCTA'
		| 'freeSevenQuestionsModalCTA'
		| 'phoneModalClose'
		| 'phoneModalView'
		| 'phoneModalPostpone'
		| 'phoneModalUpdate'
}
