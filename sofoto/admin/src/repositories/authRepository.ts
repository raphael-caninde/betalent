import { API_BASE_URL } from '@/constants/appConfig'
import { LoginModel } from '@/models'
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const authRepository = createApi({
	reducerPath: 'authRepository',
	baseQuery: fetchBaseQuery({
		baseUrl: API_BASE_URL,
	}),
	endpoints: (builder) => ({
		signIn: builder.mutation<LoginModel.Response, LoginModel.Request>({
			query: (userCredentials) => ({
				url: '/login',
				method: 'POST',
				body: userCredentials,
			}),
		}),
	}),
})

export default authRepository
