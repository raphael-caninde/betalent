import { API_BASE_URL } from '@/constants/appConfig'
import { setAuthorization } from '@/helpers'
import { PriceModel } from '@/models'
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const priceRepository = createApi({
	reducerPath: 'priceRepository',
	baseQuery: fetchBaseQuery({
		prepareHeaders: setAuthorization,
		baseUrl: API_BASE_URL,
	}),
	tagTypes: ['Pricing'],
	endpoints: (builder) => ({
		list: builder.query<PriceModel.PriceList, WithTeamIdParams>({
			query: ({ teamId }) => ({
				url: `teams/${teamId}/pricing`,
				method: 'GET',
			}),
			providesTags: ['Pricing'],
		}),
		create: builder.mutation<void, PriceModel.PriceCreate>({
			query: ({ teamId, ...body }) => ({
				url: `teams/${teamId}/pricing`,
				method: 'POST',
				body,
			}),
			invalidatesTags: ['Pricing'],
		}),
	}),
})

export default priceRepository
