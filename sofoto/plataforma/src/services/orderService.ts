import { Api } from '@/config/api'
import CatchAxios from '@/helpers/catchAxios'
import {
	OrderResponse,
	OrderShowResponse,
	OrderListRequest,
} from '@/models/order.model'

export default class orderService {
	@CatchAxios('Ocorreu um erro ao obter a lista de pedidos', true)
	public static async orderList({ token, status, search }: OrderListRequest) {
		const response = await Api.get(
			`/orders?status=${status}&search=${search}&perPage=1000`,
			{
				headers: {
					Authorization: `bearer ${token}`,
				},
				cache: false,
			}
		)

		const responseData: OrderResponse = response.data

		return responseData
	}

	@CatchAxios('', false)
	public static async getOrder(id: number, token: string) {
		const response = await Api.get(`/orders/${id}`, {
			headers: {
				Authorization: `bearer ${token}`,
			},
			cache: false,
		})

		const responseData: OrderShowResponse = response.data

		return responseData
	}

	@CatchAxios('', false)
	public static async getOrderDetails(id: number, token: string) {
		const response = await Api.get(`/orders/${id}/details`, {
			headers: {
				Authorization: `bearer ${token}`,
			},
			cache: false,
		})

		return response.data
	}
}
