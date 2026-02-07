import { useParams } from 'react-router-dom'

import { useNavigationName, useTags } from '@/hooks'
import { eventService, filtersService } from '@/services'
import { useAppSelector } from '@/store/hooks'
import { Loading } from '@/views/Loading'
import { Box, Center, Flex, Heading } from '@chakra-ui/react'

import EventTable from '../Event/components/EventTable'

export default function EventReport() {
	const { id: eventId } = useParams()
	const { mainTypeTags } = useTags()

	const { navigation } = useAppSelector((state) => state)
	const navigationName = useNavigationName()

	const { generic } = filtersService.listAllTags({
		mainTypeId: mainTypeTags?.selected?.value,
		eventId: Number(eventId),
	})

	const { data: eventInfo, isLoading } = eventService.show({
		id: Number(eventId),
	})

	if (navigation.loading || !eventInfo || isLoading) {
		return <Loading minH='calc(100vh - 130px)' />
	}

	return (
		<>
			<Box pt={{ base: '130px', md: '80px', xl: '80px' }}>
				<Center>
					<Heading>{navigationName}</Heading>
				</Center>
				<EventTable id={Number(eventId)} generic={generic} />
				<Flex justifyContent='center' mt='10' />
			</Box>
		</>
	)
}
