import { API_BASE_URL } from '@/constants/appConfig'
import { setAuthorization } from '@/helpers'
import { UserModel } from '@/models'
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const userRepository = createApi({
	reducerPath: 'userRepository',
	baseQuery: fetchBaseQuery({
		prepareHeaders: setAuthorization,
		baseUrl: API_BASE_URL,
	}),
	tagTypes: ['Users', 'User'],

	endpoints: (builder) => ({
		list: builder.query<UserModel.List, UserModel.ListRequest>({
			query: ({ page = 1 }) => ({
				url: `teams/my/users?page=${page}`,
				method: 'GET',
			}),
			providesTags: ['Users'],
		}),

		create: builder.mutation<void, UserModel.Create>({
			query: (body) => ({
				url: 'teams/my/users',
				method: 'POST',
				body,
			}),
			invalidatesTags: ['Users'],
		}),

		show: builder.query<UserModel.ShowResponse, UserModel.ShowRequest>({
			query: ({ id }) => ({
				url: `teams/my/users/${id}`,
				method: 'GET',
			}),
		}),

		update: builder.mutation<void, UserModel.Update>({
			query: ({ id, ...body }) => ({
				url: `teams/my/users/${id}`,
				method: 'PUT',
				body: body.body,
			}),
			invalidatesTags: ['Users', 'User'],
		}),

		profile: builder.query<UserModel.Profile, void>({
			query: () => ({
				url: 'teams/my/users/me',
				method: 'GET',
			}),
		}),

		delete: builder.mutation<void, UserModel.DeleteRequest>({
			query: ({ id, forceDelete }) => ({
				url: `teams/my/users/${id}?forceDelete=${forceDelete}`,
				method: 'DELETE',
			}),
			invalidatesTags: ['Users'],
		}),
		activate: builder.mutation<void, UserModel.Delete>({
			query: ({ id }) => ({
				url: `teams/my/activate/users/${id.toString()}`,
				method: 'PUT',
			}),
			invalidatesTags: ['Users'],
		}),
	}),
})

export default userRepository
