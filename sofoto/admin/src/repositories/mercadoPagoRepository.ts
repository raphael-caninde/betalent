import { API_BASE_URL } from '@/constants/appConfig'
import { setAuthorization } from '@/helpers'
import { GetAuthorization, SetAccessToken } from '@/models/mercadopago.model'
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const mercadopagoRepository = createApi({
	reducerPath: 'mercadopagoRepository',
	baseQuery: fetchBaseQuery({
		prepareHeaders: setAuthorization,
		baseUrl: API_BASE_URL,
	}),
	tagTypes: ['Watermarks'],
	endpoints: (builder) => ({
		getAuthorization: builder.mutation<GetAuthorization, void>({
			query: () => ({
				url: `teams/my/mercadopago`,
				method: 'POST',
			}),
		}),
		createAccessToken: builder.mutation<void, SetAccessToken>({
			query: (body) => ({
				url: `teams/my/mercadopago/accesstoken`,
				method: 'POST',
				body,
			}),
		}),
	}),
})

export default mercadopagoRepository
