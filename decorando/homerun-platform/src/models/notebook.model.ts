export type NotebookProps = {
	createdAt: string
	date: string
	id: number
	name: string
	questions: number
}

export interface AllNotebooksResponse {
	notebooks: Array<NotebookProps>
}

export interface AllFolderNotebooksResponse {
	id: number
	client_id: string
	name: string
	created_at: string
	updated_at: string
	notebooksCount: number
}

export type FolderNotebookProps = {
	id: number
	clientId: string
	notebookFolderId: number
	name: string
	createdAt: string
	updatedAt: string
	questions?: number
	date: string
}

export type FolderNotebooksResponse = {
	id: number
	client_id: string
	name: string
	created_at: string
	updated_at: string
	notebooks: Array<FolderNotebookProps>
	notebooksCount?: number
}

export interface CreateNotebookRequest {
	name: string
}

export interface CreateNotebookInFolderRequest {
	name: string
	idFolder?: string
}

export interface CreateNotebookResponse {
	id: number
	name: string
	questions: []
}

export interface EditNotebookRequest {
	name: string
	id: string
}

export interface EditNotebookResponse {
	id: number
	clientId: string
	name: string
}

export interface QuestionToNotebookRequest {
	notebookId: number
	questionId: number
}

export interface NotebookToFolderRequest {
	notebookId: number
	folderId: number
}

export interface AnswerQuestionNotebookRequest {
	questionId: number
	answer: boolean | undefined
	notebookId: number
}

export interface DeleteNotebookQuestionRequest {
	questionId: string | number
	notebookId: string | number
}

export interface NotebookQuestionHistoricRequest {
	questionId: number
	notebookId: number | undefined
}

export interface NotebookQuestionHistoricResponse {
	questionHistoric: Array<{
		id: number
		questionId: number
		notebookId: number
		clientId: string
		clientResponse: number
		createdAt: string
		updatedAt: string
		isCorrect: number
	}>
}
