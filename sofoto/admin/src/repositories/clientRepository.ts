import { API_BASE_URL } from '@/constants/appConfig'
import { setAuthorization } from '@/helpers'
import { ClientModel } from '@/models'
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const clientRepository = createApi({
	reducerPath: 'clientRepository',
	baseQuery: fetchBaseQuery({
		prepareHeaders: setAuthorization,
		baseUrl: API_BASE_URL,
	}),
	tagTypes: ['Clients', 'ClientOrders', 'Client'],
	endpoints: (builder) => ({
		list: builder.query<ClientModel.List, ClientModel.ListRequest>({
			query: ({ page, search }) => ({
				url: `clients?page=${page}&search=${search}`,
				method: 'GET',
			}),
			providesTags: ['Clients'],
		}),
		show: builder.query<ClientModel.Show, ClientModel.ShowRequest>({
			query: ({ id }) => ({
				url: `clients/${id}`,
				method: 'GET',
			}),
			providesTags: ['Client'],
		}),
		edit: builder.mutation<void, ClientModel.Update>({
			query: ({ id, ...body }) => ({
				url: `clients/${id}`,
				method: 'PUT',
				body,
			}),
			invalidatesTags: ['Client'],
		}),
		clientOrdersList: builder.query<
			ClientModel.ListOrders,
			ClientModel.ListOrdersRequest
		>({
			query: ({ id, page, status }) => ({
				url: `clients/${id}/orders?page=${page}&status=${status}&limit=10`,
				method: 'GET',
			}),
			providesTags: ['ClientOrders'],
		}),
		delete: builder.mutation<void, ClientModel.ShowRequest>({
			query: ({ id }) => ({
				url: `clients/${id}`,
				method: 'DELETE',
			}),
		}),
	}),
})

export default clientRepository
