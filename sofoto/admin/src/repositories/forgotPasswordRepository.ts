import { API_BASE_URL } from '@/constants/appConfig'
import { ForgotPasswordModel } from '@/models'
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const forgotPasswordRepository = createApi({
	reducerPath: 'forgotPasswordRepository',
	baseQuery: fetchBaseQuery({
		baseUrl: API_BASE_URL,
	}),
	endpoints: (builder) => ({
		sendCode: builder.mutation<void, ForgotPasswordModel.SendCode>({
			query: ({ email }) => ({
				url: `/password/forgot?email=${email}`,
				method: 'GET',
			}),
		}),

		changePassword: builder.mutation<void, ForgotPasswordModel.ChangePassword>({
			query: (body) => ({
				url: '/password/forgot',
				method: 'POST',
				body,
			}),
		}),
	}),
})

export default forgotPasswordRepository
