import { Api } from '@/config/api'
// import CatchAxios from '@/helpers/catchAxios'
import { TagsModel } from '@/models'
import { Tags } from '@/models/tags.model'

interface FilterRequest {
	tags: string[]
}

export default class FilterService {
	// @CatchAxios('Ocorreu um erro ao carregar todos os filtros', false)
	public static async getFilters(team: string): Promise<TagsModel.Tags> {
		const response = await Api.get(`/teams/${team}/filters/tags`)
		const responseTags: Tags = response.data

		return responseTags
	}

	public static async getGenericFilters(
		team: string,
		tags: string[],
		event: string
	): Promise<TagsModel.Tags> {
		const request: FilterRequest = {
			tags,
		}

		const response = await Api.get(
			`/teams/${team}/filters/tags?date=${event}`,
			{
				params: request,
				cache: false,
			}
		)
		const responseTags: Tags = response.data

		return responseTags
	}

	public static async getCamerasFilters(team: string, eventDate: string) {
		const response = await Api.get(
			`/teams/${team}/filters/cameras?eventDate=${eventDate}`
		)

		return response.data
	}
}
