interface Request {
	email: string
	password: string
}

interface Response {
	type: string
	token: string
}

export type { Request, Response }
