import { Meta } from './meta.model'

export type ModulesProps = {
	id: number
	name: string
	description?: string
	isFree: number
	showPercentage: number
	url?: string
	image?: string
	createdAt: string
	updatedAt: string
	lastAcess: string
	isFavorite: boolean
}
export type LastAccessClassesProps = {
	id: number
	name: string
	description?: string
	isFree: number
	showPercentage: number
	url?: string
	image?: string
	createdAt: string
	updatedAt: string
	lastAcess: string
}

export type AllClientModulesResponse = {
	modules: Array<ModulesProps>
	others: Array<ModulesProps>
	lastAccessModules: Array<LastAccessClassesProps>
	favoriteClasses: Array<ModulesProps>
	meta: Meta
}

export type AllModulesContentResponse = {
	module: ModulesProps
	contents: Array<{
		id: number
		moduleId: number
		name: string
		description: string
		isFinished: boolean
		day: number
		position: number
		expirationDate: string
		pdfs: number
		timesFinished: number
		createdAt: string
		updatedAt: string
	}>
}

export type FilesPDF = {
	id: number
	library_id: number
	file: string
	name: string
	url: string
	downloaded: boolean
}

export type ModuleContentShowResponse = {
	data: {
		id: number
		moduleId: number
		name: string
		description: string
		day: number
		position: number
		isFinished: boolean
		expirationDate: string
		createdAt: string
		updatedAt: string
		files: Array<FilesPDF>
		module: ModulesProps
	}
	back?: {
		id: number
		name: string
	}
	next?: {
		id: number
		name: string
	}
}

export type ModuleContentFinishRequest = {
	isFinished: boolean
	contentId: string | number
}

export interface PdfResponse {
	data: string
}

export interface PdfRequest {
	name: string
	fileId: number
}

export interface CommentContentRequest {
	contentId: number
	message: string
}

export interface ListCoursesResquest {
	page?: number
	limit?: number
	search?: string
}
export interface FavoriteRequest {
	moduleId: string | number
	isFavorite: boolean
}
