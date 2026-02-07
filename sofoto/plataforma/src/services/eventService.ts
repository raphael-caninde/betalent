import { Api } from '@/config/api'
import CatchAxios from '@/helpers/catchAxios'
import { EventsModel, TeamModel } from '@/models'

export default class EventService {
	// @CatchAxios('Ocorreu um erro ao localizar os eventos', true)
	public static async getEvents(
		team: string
	): Promise<EventsModel.EventsResponse> {
		const response = await Api.get(`/teams/${team}/events `)
		const responseEvents: EventsModel.EventsResponse = response.data

		return responseEvents
	}

	public static async getAllEvents({
		team,
		page,
		date,
		search,
	}: EventsModel.AllEventsResponse): Promise<EventsModel.EventsResponse> {
		const response = await Api.get(
			`/teams/${team}/events?page=${page}&perPage=${20}${
				date ? `&date=${date}` : ''
			}${search ? `&search=${search}` : ''}`
		)
		const responseEvents: EventsModel.EventsResponse = response.data

		return responseEvents
	}

	public static async getEventsDate(team: string): Promise<Array<string>> {
		const response = await Api.get(`/teams/${team}/events/dates`)
		const responseEvents: Array<string> = response.data

		return responseEvents
	}

	public static async getTeams(): Promise<TeamModel.TeamsResponse> {
		const response = await Api.get(`/teams`)
		const responseTeams: TeamModel.TeamsResponse = response.data

		return responseTeams
	}

	public static async showTeamInfo(
		slugTeam: string
	): Promise<TeamModel.TeamLogoResponse> {
		const response = await Api.get(`/teams/${slugTeam}/logo`)
		const responseTeams: TeamModel.TeamLogoResponse = response.data

		return responseTeams
	}
}
