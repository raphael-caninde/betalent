import { API_BASE_URL } from '@/constants/appConfig'
import { setAuthorization } from '@/helpers'
import { EventModel } from '@/models'
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const eventRepository = createApi({
	reducerPath: 'eventRepository',
	baseQuery: fetchBaseQuery({
		prepareHeaders: setAuthorization,
		baseUrl: API_BASE_URL,
	}),
	tagTypes: ['Events', 'Event'],
	endpoints: (builder) => ({
		list: builder.query<EventModel.List, EventModel.ListRequest>({
			query: ({ team, notPublished }) => ({
				url: `teams/my/events?team=${team || ''}&notPublished=${
					notPublished || ''
				}`,
				method: 'GET',
			}),
			providesTags: ['Events'],
		}),

		show: builder.query<EventModel.ShowResponse, EventModel.ShowRequest>({
			query: ({ id }) => ({
				url: `teams/my/events/${id}`,
				method: 'GET',
			}),
			providesTags: ['Event'],
		}),

		create: builder.mutation<void, EventModel.CreateRequest>({
			query: (body) => ({
				url: `teams/my/events`,
				method: 'POST',
				body,
			}),
			invalidatesTags: ['Events'],
		}),

		delete: builder.mutation<void, EventModel.Delete>({
			query: ({ id }) => ({
				url: `teams/my/events/${id}`,
				method: 'DELETE',
			}),
			invalidatesTags: ['Events'],
		}),

		update: builder.mutation<void, EventModel.Update>({
			query: ({ id, body }) => ({
				url: `teams/my/events/${id}`,
				method: 'PUT',
				body,
			}),
			invalidatesTags: ['Events', 'Event'],
		}),
		publish: builder.mutation<void, EventModel.PublishRequest>({
			query: ({ id, ...body }) => ({
				url: `teams/my/events/${id}/publish`,
				method: 'POST',
				body,
			}),
			invalidatesTags: ['Events', 'Event'],
		}),
		removeCache: builder.mutation<void, EventModel.RemoveCacheRequest>({
			query: ({ id, ...body }) => ({
				url: `teams/my/events/${id}/remove-cache`,
				method: 'POST',
				body,
			}),
			invalidatesTags: ['Events', 'Event'],
		}),
		autoGrouper: builder.mutation<void, EventModel.AutoGrouperRequest>({
			query: ({ id, ...body }) => ({
				url: `teams/my/events/${id}/autogrouper`,
				method: 'POST',
				body,
			}),
			invalidatesTags: ['Events', 'Event'],
		}),
	}),
})

export default eventRepository
