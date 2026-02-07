interface SendCode {
	email: string
}

interface ChangePassword {
	token: string
	password: string
	passwordConfirmation: string
}

export type { SendCode, ChangePassword }
