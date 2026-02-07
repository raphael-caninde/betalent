import { Api } from '@/config/api'
import CatchAxios from '@/helpers/catchAxios'
import {
	AllProdutsResponse,
	ProductsSellResponse,
	ShowProdutResponse,
	sendImageUploadRequest,
	sendImageUploadResponse,
} from '@/models/product.model'

export default class ProductsService {
	@CatchAxios('Ocorreu um erro ao listar os produtos', true)
	public static async getAllProducts() {
		const response = await Api.get('/products', {
			cache: false,
		})

		const responseData: AllProdutsResponse = response.data

		return responseData
	}

	@CatchAxios('Ocorreu um erro ao listar os produtos', true)
	public static async getProductsSell() {
		const response = await Api.get('/products/possell', {
			cache: false,
		})

		const responseData: ProductsSellResponse = response.data

		return responseData
	}

	@CatchAxios('', false)
	public static async showProduct(
		slug: string,
		orderId?: string,
		clientId?: string
	) {
		const response = await Api.get(
			`/products/details/${slug}?${
				clientId ? `clientId=${clientId}&orderId=${orderId}` : ''
			}`,
			{
				/* 	headers: {
				Authorization: `bearer ${token}`,
			}, */
				cache: false,
			}
		)

		const responseData: ShowProdutResponse = response.data.data

		return responseData
	}

	@CatchAxios('Ocorreu um erro ao enviar a imagem', true)
	public static async sendImageUpload(
		payload: sendImageUploadRequest,
		token: string,
		updateFile: (progress: number) => void
	) {
		const response = await Api.post('/products/upload/image', payload, {
			headers: {
				Authorization: `bearer ${token}`,
			},
			cache: false,
			onUploadProgress: (progressEvent) => {
				if (progressEvent.total) {
					let progress: number = Math.round(
						(progressEvent.loaded * 100) / progressEvent.total
					)

					updateFile(progress)
				}
			},
		})

		const responseData: sendImageUploadResponse = response.data

		return responseData
	}
}
