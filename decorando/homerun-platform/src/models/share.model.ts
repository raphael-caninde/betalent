export interface ShareRequest {
	id: number
}

export type shareType = {
	id: number
	type: 'filter' | 'folderFilter' | 'notebook' | 'folderNotebook'
}
