import { Api } from '@/config/api'
import CatchAxios from '@/helpers/catchAxios'
import { GalleryModel } from '@/models'
import { ImagesResponse } from '@/models/gallery.model'

interface ImagesRequest {
	tags?: string[]
	cameras?: string[]
}
export default class ImageService {
	@CatchAxios('Ocorreu um erro ao buscar as imagens', true)
	public static async getImages({
		page,
		tags,
		event,
		date,
		slug,
		cameras,
		startTime,
	}: {
		page: number
		tags?: string[]
		event?: string
		date?: string
		slug: string
		cameras?: string[]
		startTime?: string
	}): Promise<GalleryModel.ImagesResponse> {
		const request: ImagesRequest = {}
		if (tags?.length) request.tags = tags
		if (cameras?.length) request.cameras = cameras

		let url = `/teams/${slug}/images?page=${page}`

		if (event) url += `&event=${event}`
		if (date) url += `&date=${date}`
		if (startTime) url += `&startTime=${startTime}`

		const response = await Api.get(url, {
			params: request,
			cache: false,
		})

		return response.data as ImagesResponse
	}

	public static async getSingleImages(
		id: string,
		slug: string
	): Promise<GalleryModel.Data> {
		const response = await Api.get(`/images/${id}?teamSlug=${slug}`)
		const responseSingleImage: GalleryModel.Data = response.data

		return responseSingleImage
	}

	public static async getSingleImageWithEvent(
		team: string,
		page: number,
		date: string,
		code: string
	): Promise<GalleryModel.ResponseImages> {
		const response = await Api.get(
			`teams/${team}/images?page=${page}&date=${date}&code=${code}`
		)
		const responseSingleImage: GalleryModel.ResponseImages = response.data

		return responseSingleImage
	}
}
