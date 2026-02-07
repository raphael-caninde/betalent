import { teamRepository } from '@/repositories'

function useGetDashboard() {
	const { data, isLoading } = teamRepository.useDashboardQuery()

	return { data, isLoading }
}

export default {
	getDashboard: useGetDashboard,
}
