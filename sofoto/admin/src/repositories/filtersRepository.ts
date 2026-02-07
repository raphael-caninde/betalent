import { API_BASE_URL } from '@/constants/appConfig'
import { setAuthorization } from '@/helpers'
import { FilterModel } from '@/models'
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const filtersRepository = createApi({
	reducerPath: 'filtersRepository',
	baseQuery: fetchBaseQuery({
		prepareHeaders: setAuthorization,
		baseUrl: API_BASE_URL,
	}),
	tagTypes: ['filter', 'ownerFilter'],
	endpoints: (builder) => ({
		listAllTags: builder.query<
			FilterModel.ListAllTags,
			FilterModel.ListAllTagsRequest
		>({
			query: ({ eventId }) => ({
				url: `/teams/my/filters/tags?eventId=${eventId || ''}`,
				method: 'GET',
			}),
			providesTags: ['filter'],
		}),
		listOwners: builder.query<
			FilterModel.ListOwners,
			FilterModel.ListOwnersRequest
		>({
			query: ({ eventId }) => ({
				url: `/filters/${eventId}/owners`,
				method: 'GET',
			}),
			providesTags: ['ownerFilter'],
		}),
		listEvents: builder.query<
			FilterModel.ListEvents,
			FilterModel.ListEventsRequest
		>({
			query: ({ teamId }) => ({
				url: `/filters/events?teamId=${teamId}`,
				method: 'GET',
			}),
		}),
		listUsers: builder.query<
			FilterModel.ListUsers,
			FilterModel.ListUsersRequest
		>({
			query: ({ teamId }) => ({
				url: `/teams/${teamId}/filters/users`,
				method: 'GET',
			}),
		}),
	}),
})

export default filtersRepository
