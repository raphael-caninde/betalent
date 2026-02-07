import { Formatters } from '@/helpers'
import { imageGroupService } from '@/services'
import { WarningIcon } from '@chakra-ui/icons'
import {
	Button,
	Flex,
	Image,
	Td,
	Text,
	Tr,
	Box,
	useColorModeValue,
} from '@chakra-ui/react'

interface ITablesTableRow {
	id: number
	eventId: number
	images: Array<string>
	imagesId: Array<number>
	group: string
	divergentTags: boolean
}

export default function TablesTableRow(props: ITablesTableRow) {
	const { id, eventId, images, imagesId, group, divergentTags } = props
	const textColor = useColorModeValue('gray.700', 'white')

	const { execute: goToEvent } = imageGroupService.getGroupTags(group, eventId)
	const { execute: removeFromGroup } = imageGroupService.removeFromGroup()

	const handleRemove = async (imageIndex: number) => {
		try {
			await removeFromGroup({ eventId, imageId: imageIndex })
		} catch (error) {
			//
		}
	}

	const handleClick = async () => {
		await goToEvent()
	}

	return (
		<Tr _hover={{ cursor: 'pointer' }}>
			<Td onClick={handleClick}>
				<Flex direction='column' justifyContent='center'>
					<Text
						fontSize='md'
						textAlign='center'
						color={textColor}
						fontWeight='bold'
					>
						{id}
					</Text>
				</Flex>
			</Td>

			<Td overflow='auto' textAlign='center'>
				<Flex direction='row' gap='5px' wrap='wrap' justifyContent='center'>
					{images.map((image, index) => (
						<Box key={imagesId[index]} height='150px' position='relative'>
							<Box display='flex' width='100%' justifyContent='flex-end'>
								<Button
									colorScheme='red'
									position='absolute'
									size='xs'
									zIndex='1'
									borderRadius='full'
									padding='0'
									bg='rgba(255, 255, 255, 0.8)'
									border='2px solid red'
									color='red'
									marginBottom='5px'
									onClick={() => handleRemove(imagesId[index])}
								>
									x
								</Button>
							</Box>
							<Image
								src={Formatters.imageLink('preview', image)}
								width='100%'
								height='100%'
								objectFit='contain'
							/>
						</Box>
					))}
				</Flex>
			</Td>

			<Td textAlign='center'>
				{divergentTags && (
					<Flex alignItems='center' justifyContent='center' gap='4px'>
						<WarningIcon boxSize={5} color='red' />
						<Text
							fontSize='sm'
							fontWeight='bold'
							mr='2'
							justifySelf='center'
							textAlign='center'
						>
							Tags divergentes entre imagens
						</Text>
					</Flex>
				)}
			</Td>
		</Tr>
	)
}
