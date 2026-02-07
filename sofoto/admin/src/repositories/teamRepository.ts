import { API_BASE_URL } from '@/constants/appConfig'
import { setAuthorization } from '@/helpers'
import { TeamModel } from '@/models'
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const teamRepository = createApi({
	reducerPath: 'teamRepository',
	baseQuery: fetchBaseQuery({
		prepareHeaders: setAuthorization,
		baseUrl: API_BASE_URL,
	}),
	tagTypes: ['BannerImage', 'Logo'],
	endpoints: (builder) => ({
		list: builder.query<TeamModel.List, TeamModel.ListRequest>({
			query: ({ page = 1, perPage }) => ({
				url: `teams?page${page}${page && perPage ? `&perPage=${perPage}` : ''}`,
				method: 'GET',
			}),
			providesTags: ['BannerImage', 'Logo'],
		}),

		getTeamsList: builder.mutation<TeamModel.List, TeamModel.ListRequest>({
			query: ({ page = 1, perPage }) => ({
				url: `teams?page${page}${page && perPage ? `&perPage=${perPage}` : ''}`,
				method: 'GET',
			}),
		}),

		create: builder.mutation<void, TeamModel.Create>({
			query: (body) => ({
				url: 'teams',
				method: 'POST',
				body,
			}),
			invalidatesTags: ['Logo'],
		}),

		show: builder.query<TeamModel.ShowResponse, TeamModel.ShowRequest>({
			query: ({ id }) => ({
				url: `teams/${id}`,
				method: 'GET',
			}),
			providesTags: ['BannerImage', 'Logo'],
		}),

		showLogo: builder.query<TeamModel.ShowLogoResponse, TeamModel.ShowRequest>({
			query: ({ id }) => ({
				url: `teams/${id}/logo`,
				method: 'GET',
			}),
			providesTags: ['BannerImage', 'Logo'],
		}),

		update: builder.mutation<void, TeamModel.UpdateInfos>({
			query: ({ id, ...body }) => ({
				url: `teams/${id}`,
				method: 'PUT',
				body,
			}),
			invalidatesTags: ['BannerImage'],
		}),

		updateImageBanner: builder.mutation<void, TeamModel.UpdateImageBanner>({
			query: ({ id, body }) => ({
				url: `teams/${id}`,
				method: 'PUT',
				body,
			}),
			invalidatesTags: ['BannerImage'],
		}),

		updateLogo: builder.mutation<void, TeamModel.UpdateImageBanner>({
			query: ({ id, body }) => ({
				url: `teams/${id}/logo`,
				method: 'POST',
				body,
			}),
			invalidatesTags: ['Logo'],
		}),

		destroy: builder.mutation<void, TeamModel.Destroy>({
			query: ({ id }) => ({
				url: `teams/${id}`,
				method: 'DELETE',
			}),
			invalidatesTags: ['Logo'],
		}),

		dashboard: builder.query<TeamModel.Dashboard, void>({
			query: () => ({
				url: 'teams/my/dashboard',
				method: 'GET',
			}),
		}),
	}),
})

export default teamRepository
