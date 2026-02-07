import { API_BASE_URL } from '@/constants/appConfig'
import { setAuthorization } from '@/helpers'
import { OrderModel } from '@/models'
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const orderRepository = createApi({
	reducerPath: 'orderRepository',
	baseQuery: fetchBaseQuery({
		prepareHeaders: setAuthorization,
		baseUrl: API_BASE_URL,
	}),
	tagTypes: ['Orders'],

	endpoints: (builder) => ({
		listOrders: builder.query<OrderModel.ListOrders, OrderModel.ListRequest>({
			query: ({ page, status, search, teamId, paramTeamId }) => ({
				url: `teams/${teamId}/orders?page=${page}&status=${status}&search=${search}&limit=10${
					paramTeamId ? `&teamId=${paramTeamId}` : ''
				}`,
				method: 'GET',
			}),
			providesTags: ['Orders'],
		}),

		showOrder: builder.query<OrderModel.ShowOrder, OrderModel.ShowRequest>({
			query: ({ id }) => ({
				url: `orders/${id}`,
				method: 'GET',
			}),
			providesTags: ['Orders'],
		}),

		listImages: builder.query<OrderModel.ListImages, OrderModel.ShowRequest>({
			query: ({ id }) => ({
				url: `orders/${id}/images`,
				method: 'GET',
			}),
			providesTags: ['Orders'],
		}),

		listProducts: builder.query<
			OrderModel.ListProducts,
			OrderModel.ShowRequest
		>({
			query: ({ id }) => ({
				url: `orders/${id}/products`,
				method: 'GET',
			}),
			providesTags: ['Orders'],
		}),

		delivered: builder.mutation<void, OrderModel.ShowRequest>({
			query: ({ id }) => ({
				url: `orders/${id}/delivered`,
				method: 'POST',
			}),
			invalidatesTags: ['Orders'],
		}),

		dispatched: builder.mutation<void, OrderModel.DispatchedRequest>({
			query: ({ id, tracking }) => ({
				url: `orders/${id}/delivered`,
				method: 'POST',
				body: { tracking },
			}),
			invalidatesTags: ['Orders'],
		}),

		getSignedUploadUrl: builder.mutation<
			OrderModel.SignedUploadUrlResponse,
			OrderModel.SignedUploadUrlRequest
		>({
			query: ({ orderId, imageId, fileName }) => ({
				url: `orders/${orderId}/images/${imageId}/treated/signed?fileName=${fileName}`,
				method: 'GET',
			}),
		}),
		sendImageToServer: builder.mutation<void, OrderModel.SendImageToServer>({
			query: ({ orderId, imageId, ...body }) => ({
				url: `orders/${orderId}/images/${imageId}/treated`,
				method: 'POST',
				body,
			}),
			invalidatesTags: ['Orders'],
		}),
		create: builder.mutation<void, OrderModel.Create>({
			query: ({ ...body }) => ({
				url: `orders`,
				method: 'POST',
				body,
			}),
			invalidatesTags: ['Orders'],
		}),
		copyImages: builder.mutation<
			OrderModel.CopyImagesResponse,
			OrderModel.CopyImagesRequest
		>({
			query: ({ orderId }) => ({
				url: `orders/${orderId}/copyImages`,
				method: 'GET',
			}),
		}),
		verify: builder.mutation<
			OrderModel.VerifyResponse,
			OrderModel.VerifyRequest
		>({
			query: ({ email }) => ({
				url: `clients/verify?email=${email}`,
				method: 'GET',
			}),
		}),
		markAsPaid: builder.mutation<void, OrderModel.MarkAsPaid>({
			query: ({ id, type }) => ({
				url: `/orders/${id}`,
				body: {
					type,
				},
				method: 'PUT',
			}),
			invalidatesTags: ['Orders'],
		}),
		paymentData: builder.mutation<
			OrderModel.PaymentRequest,
			OrderModel.ShowRequest
		>({
			query: ({ id }) => ({
				url: `/orders/${id}/payment`,
				method: 'GET',
			}),
		}),
		getImageUrl: builder.mutation<
			OrderModel.GetImageUrl,
			OrderModel.GetImageUrlRequest
		>({
			query: ({ productId, orderId }) => ({
				url: `/orders/${orderId}/products/image?productId=${productId}`,
				method: 'POST',
			}),
		}),
		cancelOrder: builder.mutation<void, OrderModel.CancelOrder>({
			query: ({ id }) => ({
				url: `orders/${id}`,
				method: 'DELETE',
			}),
			invalidatesTags: ['Orders'],
		}),
	}),
})

export default orderRepository
