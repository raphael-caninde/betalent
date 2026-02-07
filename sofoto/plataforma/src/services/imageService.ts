import { Api } from '@/config/api'
import CatchAxios from '@/helpers/catchAxios'
import { ImageDownloadResponse } from '@/models/image.model'

export default class ImageService {
	@CatchAxios('Ocorreu um erro ao baixar imagem', true)
	public static async donwloadImage(imageId: number, token: string) {
		const response = await Api.get(`/download/${imageId}`, {
			headers: {
				Authorization: `bearer ${token}`,
			},
			cache: false,
		})

		const responseData: ImageDownloadResponse = response.data

		return responseData
	}
}
