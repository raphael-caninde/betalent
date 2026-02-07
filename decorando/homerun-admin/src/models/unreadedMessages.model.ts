export interface ListUnreadedMessagesResponse {
	totalModuleComments: number
	totalQuestionErrors: number
	totalModuleErrors: number
	totalQuestionComments: number
}

export interface ListUnreadedMessagesRequest {
	page?: number
	search?: string
	orderByName?: 'asc' | 'desc'
}
