import { proxy } from 'valtio'

interface AuthState {
	signed: boolean
	token: string | null
	type: string | null
}

const store = proxy<AuthState>({
	signed: false,
	token: null,
	type: null,
})

const actions = {
	login: (token: string, type: string) => {
		store.signed = true
		store.token = token
		store.type = type
	},
	logout: () => {
		store.signed = false
		store.token = null
		store.type = null
	},
}

export { store as authStore, actions as authActions }
