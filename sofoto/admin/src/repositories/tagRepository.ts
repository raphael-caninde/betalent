import { API_BASE_URL } from '@/constants/appConfig'
import { setAuthorization } from '@/helpers'
import { TagModel } from '@/models'
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const tagRepository = createApi({
	reducerPath: 'tagRepository',
	baseQuery: fetchBaseQuery({
		prepareHeaders: setAuthorization,
		baseUrl: API_BASE_URL,
	}),
	tagTypes: ['Tags', 'Tag'],
	endpoints: (builder) => ({
		list: builder.query<TagModel.List, TagModel.ListRequest>({
			query: ({ page = 1, teamId = 'my' }) => ({
				url: `teams/${teamId}/tags/?page=${page}&teamId=${
					teamId === 'my' ? 'all' : teamId
				}`,
				method: 'GET',
			}),
			providesTags: ['Tags'],
		}),

		create: builder.mutation<void, TagModel.Create>({
			query: (body) => ({
				url: `teams/${body?.teamId || 'my'}/tags`,
				method: 'POST',
				body,
			}),
			invalidatesTags: ['Tags'],
		}),

		delete: builder.mutation<void, TagModel.Delete>({
			query: ({ id, teamId }) => ({
				url: `teams/${teamId || 'my'}/tags/${id}`,
				method: 'DELETE',
			}),
			invalidatesTags: ['Tags'],
		}),
	}),
})

export default tagRepository
