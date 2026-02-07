import { LocalStorage } from '@/helpers'
import { UserModel } from '@/models'
import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface AuthState {
	signed: boolean
	token: string | null
	user: UserModel.Profile | undefined
}

const initialState: AuthState = {
	signed: false,
	token: null,
	user: undefined,
}

const storage = LocalStorage.instance

export const authSlice = createSlice({
	name: 'auth',
	initialState,
	reducers: {
		authenticate: (
			state,
			{ payload: { token } }: PayloadAction<{ token: string }>
		) => {
			storage.set('token', token)

			state.signed = true
			state.token = token
		},

		setUser: (state, { payload }: PayloadAction<UserModel.Profile>) => {
			state.user = payload
		},

		logout: (state) => {
			state.signed = false
			state.token = null

			storage.remove('token')
		},
	},
})

export const authCreators = authSlice.actions

export const authReducer = authSlice.reducer
