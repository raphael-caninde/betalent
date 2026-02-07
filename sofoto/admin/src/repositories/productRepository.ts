import { API_BASE_URL } from '@/constants/appConfig'
import { setAuthorization } from '@/helpers'
import { EditProduct, ListProducts, ListRequest } from '@/models/product.model'
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const productRepository = createApi({
	reducerPath: 'productRepository',
	baseQuery: fetchBaseQuery({
		prepareHeaders: setAuthorization,
		baseUrl: API_BASE_URL,
	}),
	tagTypes: ['Products'],

	endpoints: (builder) => ({
		listProducts: builder.query<ListProducts, ListRequest>({
			query: ({ page, search, perPage = '10' }) => ({
				url: `products?page=${page}&perPage=${perPage}&search=${search}`,
				method: 'GET',
			}),
			providesTags: ['Products'],
		}),

		editProduct: builder.mutation<void, EditProduct>({
			query: ({ id, ...body }) => ({
				url: `products/${id}`,
				method: 'PUT',
				body: body.body,
			}),
			invalidatesTags: ['Products'],
		}),
	}),
})

export default productRepository
