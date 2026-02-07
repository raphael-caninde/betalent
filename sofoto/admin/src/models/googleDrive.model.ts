type GoogleDriveUploadResponse = {
	message: string
}

type GoogleDriveUploadError = {
	error: string
	needsConnection?: boolean
	details?: string
}

type GoogleDriveConnectResponse = {
	authUrl: string
}

type GoogleDriveCredencialsResponse = {
	token: string
	clientId: string
	developerKey: string
}

export type {
	GoogleDriveUploadResponse,
	GoogleDriveUploadError,
	GoogleDriveConnectResponse,
	GoogleDriveCredencialsResponse,
}
