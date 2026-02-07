import { reduceToOption } from '@/helpers'
import { FilterModel } from '@/models'
import { filtersRepository } from '@/repositories'

interface UseListAllTagsProps {
	mainTypeId?: number
	eventId?: number
}

function useListAllTags(props?: UseListAllTagsProps) {
	const { data } = filtersRepository.useListAllTagsQuery({
		eventId: props?.eventId,
	})

	const mainTypes = data?.mainTypes?.map(reduceToOption) || []
	const generic = data?.generic?.map(reduceToOption) || []
	const color = data?.color?.map(reduceToOption) || []

	const selectedMainType = data?.mainTypes?.find(
		({ id }) => id === props?.mainTypeId
	)
	const subTypesFromMain =
		selectedMainType && selectedMainType?.subTypes?.length > 0
			? selectedMainType?.subTypes?.map(reduceToOption)
			: undefined

	const subTypes =
		props?.mainTypeId && selectedMainType ? subTypesFromMain : undefined

	return { mainTypes, generic, subTypes, color }
}

function useListAllOwners({ eventId }: FilterModel.ListOwnersRequest) {
	const { data } = filtersRepository.useListOwnersQuery({ eventId })

	return data
}

type useListEventsQueryType = {
	teamId: number
}

function useListEvents({ teamId }: useListEventsQueryType) {
	const { data, isLoading } = filtersRepository.useListEventsQuery({ teamId })

	return { data, isLoading }
}

function useListUsers({ teamId }: FilterModel.ListUsersRequest) {
	const { data, isLoading } = filtersRepository.useListUsersQuery({ teamId })

	const usersList = data?.map((user) => {
		return { value: user.id, label: user.name }
	})

	return { usersList, isLoading }
}

export default {
	listAllTags: useListAllTags,
	listEvents: useListEvents,
	listOwners: useListAllOwners,
	listUsers: useListUsers,
}
