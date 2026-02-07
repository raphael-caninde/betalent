interface GetAuthorization {
	link: string
}

interface SetAccessToken {
	code: string
	state?: string
}

export type { GetAuthorization, SetAccessToken }
