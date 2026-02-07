import { Api } from '@/config/api'
import CatchAxios from '@/helpers/catchAxios'
import {
	CartItemsResponse,
	DeleteItemCartRequest,
	InsertImageItemCartRequest,
	InsertItemCartRequest,
} from '@/models/cart.model'
import { globalActions } from '@/store'
import toast from 'react-hot-toast'

export default class CartService {
	@CatchAxios('Ocorreu um erro ao listar os produtos', true)
	public static async getCartItems(clientId: number, token: string) {
		const response = await Api.get(`/cart?clientId=${clientId}`, {
			headers: {
				Authorization: `bearer ${token}`,
			},
			cache: false,
		})

		const responseData: CartItemsResponse = response.data
		toast.success('Preços atualizados com sucesso!', {
			position: 'bottom-right',
		})
		return responseData
	}

	@CatchAxios('Ocorreu um erro ao listar os produtos', true)
	public static async getCartNotification(clientId: number, token: string) {
		const response = await Api.get(`/cart?clientId=${clientId}`, {
			headers: {
				Authorization: `bearer ${token}`,
			},
			cache: false,
		})

		const responseData: CartItemsResponse = response.data

		return responseData
	}

	@CatchAxios('Ocorreu um erro inserir os produtos no carrinho', true)
	public static async insertCartItems({
		action,
		item,
		itemType,
		clientId,
		token,
	}: InsertItemCartRequest) {
		const response = await Api.post(
			`/cart`,
			{
				action,
				teamSlug: 'eunagarupa',
				item,
				itemType,
				clientId,
			},
			{
				headers: {
					Authorization: `bearer ${token}`,
				},
				cache: false,
			}
		)

		const responseData: CartItemsResponse = response.data

		return responseData
	}

	public static async insertCartImageItems({
		action,
		teamSlug,
		item,
		itemType,
		clientId,
		token,
		overwrite = false,
	}: InsertImageItemCartRequest) {
		const response = await Api.post(
			`/cart`,
			{
				action,
				teamSlug,
				item,
				itemType,
				clientId,
				overwrite,
			},
			{
				headers: {
					Authorization: `bearer ${token}`,
				},
				cache: false,
			}
		)

		const responseData: CartItemsResponse = response.data

		globalActions.cartRefresh.set()
		toast.success('Obrigado por adicionar o item ao carrinho!', {
			position: 'bottom-right',
		})
		return responseData
	}

	@CatchAxios('Ocorreu um erro deletar os produtos no carrinho', true)
	public static async deleteCartItems({
		action,
		item,
		itemType,
		clientId,
		token,
	}: DeleteItemCartRequest) {
		const response = await Api.post(
			`/cart`,
			{
				action,
				item,
				itemType,
				clientId,
			},
			{
				headers: {
					Authorization: `bearer ${token}`,
				},
				cache: false,
			}
		)

		const responseData: CartItemsResponse = response.data
		globalActions.cartRefresh.set()

		return responseData
	}
}
