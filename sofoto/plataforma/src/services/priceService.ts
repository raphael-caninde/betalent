import { Api } from '@/config/api'
import { PriceProps } from '@/models/price.model'

export default class PriceService {
	public static async getPrices(): Promise<PriceProps> {
		const response = await Api.get(`/prices`)
		const responsePrice: PriceProps = response.data

		return responsePrice
	}
}
