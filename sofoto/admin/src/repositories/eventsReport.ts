import { API_BASE_URL } from '@/constants/appConfig'
import { setAuthorization } from '@/helpers'
import { EventsReportData } from '@/models/eventsReport.model'
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

export interface EventsReport {
	id: number
}

const eventsReportRepository = createApi({
	reducerPath: 'eventReportRepository',
	baseQuery: fetchBaseQuery({
		prepareHeaders: setAuthorization,
		baseUrl: API_BASE_URL,
	}),
	tagTypes: ['EventsReport'],
	endpoints: (builder) => ({
		list: builder.query<EventsReportData, EventsReport>({
			query: ({ id }) => ({
				url: `/teams/my/events/${id}/report`,
				method: 'GET',
			}),
			providesTags: ['EventsReport'],
		}),
	}),
})

export default eventsReportRepository
