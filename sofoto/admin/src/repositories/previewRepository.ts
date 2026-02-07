import { API_BASE_URL } from '@/constants/appConfig'
import { reduceToQueryString, setAuthorization } from '@/helpers'
import { PreviewModel } from '@/models'
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const previewRepository = createApi({
	reducerPath: 'previewRepository',
	baseQuery: fetchBaseQuery({
		prepareHeaders: setAuthorization,
		baseUrl: API_BASE_URL,
	}),
	tagTypes: ['List'],
	endpoints: (builder) => ({
		list: builder.query<PreviewModel.ListResponse, PreviewModel.ListRequest>({
			query: ({ id, ...params }) => ({
				url: `teams/my/events/${id}/images?${reduceToQueryString(params)}`,
				method: 'GET',
			}),
			providesTags: ['List'],
		}),

		remove: builder.mutation<void, PreviewModel.Remove>({
			query: ({ id, imageId }) => ({
				url: `teams/my/events/${id}/images/${imageId}`,
				method: 'DELETE',
			}),
			invalidatesTags: ['List'],
		}),

		removeMany: builder.mutation<void, PreviewModel.RemoveMany>({
			query: ({ id, imagesIds }) => {
				return {
					url: `teams/my/events/${id}/images/0?ids=${imagesIds}`,
					method: 'DELETE',
				}
			},
			invalidatesTags: ['List'],
		}),

		getSignedUploadUrl: builder.mutation<
			PreviewModel.SignedUploadUrlResponse,
			PreviewModel.SignedUploadUrlRequest
		>({
			query: ({ id, fileName }) => ({
				url: `teams/my/events/${id}/images/signed?fileName=${fileName}`,
				method: 'GET',
			}),
		}),
		getFreeSignedUploadUrl: builder.mutation<
			PreviewModel.SignedUploadUrlResponse,
			PreviewModel.FreeSignedUploadUrlRequest
		>({
			query: ({ id, fileName, code, takenAt }) => ({
				url: `teams/my/events/${id}/free-uploader/images/signed?fileName=${fileName}&code=${code}&takenAt=${takenAt}`,
				method: 'GET',
			}),
		}),

		sendImageToServer: builder.mutation<void, PreviewModel.SendImageToServer>({
			query: ({ id, ...body }) => ({
				url: `teams/my/events/${id}/images`,
				method: 'POST',
				body,
			}),
			invalidatesTags: ['List'],
		}),
		sendFreeImageToServer: builder.mutation<
			void,
			PreviewModel.SendFreeImageToServer
		>({
			query: ({ id, ...body }) => ({
				url: `teams/my/events/${id}/free-uploader/images`,
				method: 'POST',
				body,
			}),
			invalidatesTags: ['List'],
		}),
		fastSendImageToServer: builder.mutation<
			void,
			PreviewModel.FastSendImageToServer
		>({
			query: ({ id, ...body }) => ({
				url: `teams/my/events/${id}/fast-uploader/images`,
				method: 'POST',
				body,
			}),
			invalidatesTags: ['List'],
		}),
		verifyTags: builder.mutation<void, PreviewModel.VerifyTags>({
			query: (body) => ({
				url: `teams/my/verify-tags`,
				method: 'POST',
				body,
			}),
		}),

		editTags: builder.mutation<void, PreviewModel.EditTags>({
			query: ({ id, imageId, tags }) => ({
				url: `teams/my/events/${id}/images/${imageId}/tags`,
				method: 'POST',
				body: { ...tags },
			}),
			invalidatesTags: ['List'],
		}),

		addTags: builder.mutation<void, PreviewModel.AddTags>({
			query: ({ ...body }) => ({
				url: `teams/my/images/tags`,
				method: 'POST',
				body,
			}),
			invalidatesTags: ['List'],
		}),
	}),
})

export default previewRepository
