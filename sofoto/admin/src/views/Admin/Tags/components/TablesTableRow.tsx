import React from 'react'

import { Modal } from '@/components/organisms'
import { tagService } from '@/services'
import { DeleteIcon } from '@chakra-ui/icons'
import {
	Button,
	Flex,
	Tag,
	Td,
	Text,
	Tr,
	useColorModeValue,
} from '@chakra-ui/react'
import NiceModal from '@ebay/nice-modal-react'

interface ITablesTableRow {
	id: number
	title: string
	type: 'mainType' | 'subType' | 'generic' | 'color'
	team: {
		id: number
		name: string
	}
	parent: {
		id: number
		title: string
	} | null
	uploads: number
}

export default function TablesTableRow(props: ITablesTableRow) {
	const { id, title, uploads, team, type, parent } = props
	const textColor = useColorModeValue('gray.700', 'white')

	const types = {
		mainType: 'principal',
		subType: 'secundário',
		generic: 'genérico',
		color: 'cor',
	}

	const { execute: deleteTag } = tagService.delete({
		id: Number(id),
		teamId: Number(team?.id),
	})

	return (
		<Tr>
			<Td>
				<Text fontSize='md' color={textColor} fontWeight='bold'>
					{title}
				</Text>
			</Td>

			<Td>
				<Text
					fontSize='md'
					color={textColor}
					fontWeight='bold'
					textTransform='capitalize'
				>
					{types[type]}
				</Text>
			</Td>
			<Td>
				<Text fontSize='md' color={textColor} fontWeight='bold'>
					{uploads}
				</Text>
			</Td>
			<Td>
				<Text fontSize='md' color={textColor} fontWeight='bold'>
					{parent?.title}
				</Text>
			</Td>
			<Td>
				<Tag size='lg' colorScheme='blue' borderRadius='lg'>
					<Text fontSize='md' color={textColor} textTransform='capitalize'>
						{team?.name}
					</Text>
				</Tag>
			</Td>
			<Td pl='13px'>
				<Flex align='center' gap='16px' minWidth='100%'>
					<Button
						p='0px'
						bg='transparent'
						variant='no-hover'
						onClick={() =>
							NiceModal.show(Modal.Confirm, {
								title: 'Deseja excluir essa tag?',
								message:
									'Essa ação não pode ser desfeita. Todas as informações relacionadas a essa tag serão excluídas.',
								buttonLabel: 'Excluir',
								onConfirm: () => deleteTag(),
							})
						}
					>
						<DeleteIcon color='red.500' />
					</Button>
				</Flex>
			</Td>
		</Tr>
	)
}
