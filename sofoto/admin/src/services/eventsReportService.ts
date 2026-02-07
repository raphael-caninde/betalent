import eventsReportRepository, {
	EventsReport,
} from '@/repositories/eventsReport'

function useListEventsReport(payload: EventsReport) {
	const { data, isLoading, isSuccess } = eventsReportRepository.useListQuery({
		id: payload.id,
	})

	return { data, isLoading, isSuccess }
}

export default {
	list: useListEventsReport,
}
