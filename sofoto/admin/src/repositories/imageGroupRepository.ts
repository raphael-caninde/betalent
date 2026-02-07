import { API_BASE_URL } from '@/constants/appConfig'
import { setAuthorization } from '@/helpers'
import { ImageGroupModel } from '@/models'
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const imageGroupRepository = createApi({
	reducerPath: 'imageGroupRepository',
	baseQuery: fetchBaseQuery({
		prepareHeaders: setAuthorization,
		baseUrl: API_BASE_URL,
	}),
	tagTypes: ['imageGroups'],
	endpoints: (builder) => ({
		mount: builder.mutation<void, ImageGroupModel.Mount>({
			query: ({ images, eventId, groupId }) => ({
				url: `teams/my/events/${eventId}/images/groups`,
				method: 'POST',
				body: {
					images,
					groupId,
				},
			}),
		}),

		append: builder.mutation<void, ImageGroupModel.Append>({
			query: ({ images, eventId, groupId }) => ({
				url: `teams/my/events/${eventId}/images/groups/${groupId}/append`,
				method: 'POST',
				body: {
					images,
				},
			}),
		}),

		unmount: builder.mutation<void, ImageGroupModel.Unmount>({
			query: ({ imageId, eventId, ...body }) => ({
				url: `teams/my/events/${eventId}/images/${imageId}/groups/unmount`,
				method: 'POST',
				body,
			}),
			invalidatesTags: ['imageGroups'],
		}),

		list: builder.query<ImageGroupModel.ListResponse, ImageGroupModel.List>({
			query: ({ eventId, page, tag }) => {
				const tagsQuery = Array.isArray(tag)
					? tag.map((t) => `tags[]=${t}`).join('&')
					: ''

				return {
					url: `teams/my/image-groups?eventId=${eventId}&page=${page}&${tagsQuery}`,
					method: 'GET',
				}
			},
			providesTags: ['imageGroups'],
		}),
		groupTags: builder.mutation<
			ImageGroupModel.ImageGroupTagResponse,
			ImageGroupModel.ImageGroupTag
		>({
			query: ({ group }) => ({
				url: `teams/my/image-groups/${group}/tags`,
				method: 'GET',
			}),
		}),

		removeImage: builder.mutation<void, { groupId: string; imageId: number }>({
			query: ({ groupId, imageId }) => ({
				url: `group/${groupId}/remove-image`,
				method: 'DELETE',
				body: { imageId },
			}),
		}),
	}),
})

export const { useRemoveImageMutation } = imageGroupRepository

export default imageGroupRepository
