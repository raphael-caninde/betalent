import { API_BASE_URL } from '@/constants/appConfig'
import { setAuthorization } from '@/helpers'
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const gatewayRepository = createApi({
	reducerPath: 'gatewayRepository',
	baseQuery: fetchBaseQuery({
		prepareHeaders: setAuthorization,
		baseUrl: API_BASE_URL,
	}),
	tagTypes: [],
	endpoints: (builder) => ({
		connect: builder.mutation<void, { id: string; body: FormData }>({
			query: ({ id, body }) => ({
				url: `teams/${id}/interbank`,
				method: 'POST',
				body,
			}),
		}),
	}),
})

export default gatewayRepository
