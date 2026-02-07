import { API_BASE_URL } from '@/constants/appConfig'
import { setAuthorization } from '@/helpers'
import { WatermarkModel } from '@/models'
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const watermarkRepository = createApi({
	reducerPath: 'watermarkRepository',
	baseQuery: fetchBaseQuery({
		prepareHeaders: setAuthorization,
		baseUrl: API_BASE_URL,
	}),
	tagTypes: ['Watermarks'],
	endpoints: (builder) => ({
		list: builder.query<WatermarkModel.List, void>({
			query: () => ({
				url: `teams/my/watermarks`,
				method: 'GET',
			}),
		}),

		listWaterMark: builder.query<
			WatermarkModel.List,
			WatermarkModel.ListWaterMarkRequest
		>({
			query: ({ teamId }) => ({
				url: `teams/${teamId}/watermarks`,
				method: 'GET',
			}),
			providesTags: ['Watermarks'],
		}),

		getSignedUploadUrl: builder.mutation<
			WatermarkModel.SignedUploadUrlResponse,
			WatermarkModel.SignedUploadUrlRequest
		>({
			query: ({ orientation }) => ({
				url: `teams/my/watermarks/signed?orientation=${orientation}`,
				method: 'GET',
			}),
		}),

		sendWaterMark: builder.mutation<void, WatermarkModel.SendWaterMarkRequest>({
			query: ({ teamId, body }) => ({
				url: `teams/${teamId}/watermarks`,
				method: 'POST',
				body,
			}),
			invalidatesTags: ['Watermarks'],
		}),

		sendImageToServer: builder.mutation<void, WatermarkModel.Create>({
			query: (body) => ({
				url: 'teams/my/watermarks',
				method: 'POST',
				body,
			}),
		}),
	}),
})

export default watermarkRepository
