import React from 'react'

import { Modal } from '@/components/organisms'
import { teamRepository } from '@/repositories'
import { DeleteIcon, EditIcon } from '@chakra-ui/icons'
import {
	Avatar,
	Button,
	Flex,
	Td,
	Text,
	Tr,
	useColorModeValue,
} from '@chakra-ui/react'
import NiceModal from '@ebay/nice-modal-react'

import EditTeam from './EditTeam'

interface ITablesTableRow {
	id: number
	name: string
	mainPhotographer: string
	slug: string
	teamAddress: string
	logo: string
	// eslint-disable-next-line react/no-unused-prop-types
	instagram: string
	physicalProduct: boolean
}

export default function TablesTableRow(props: ITablesTableRow) {
	const {
		id,
		name,
		mainPhotographer,
		slug,
		teamAddress,
		logo,
		physicalProduct,
	} = props
	const textColor = useColorModeValue('gray.700', 'white')

	const [deleteTeam] = teamRepository.useDestroyMutation()

	return (
		<Tr>
			<Td minWidth={{ sm: '250px' }} pl='0px'>
				<Flex align='center' py='.8rem' minWidth='100%' flexWrap='nowrap'>
					<Avatar src={logo} w='50px' borderRadius='12px' me='18px' />
					<Flex direction='column'>
						<Text
							fontSize='md'
							color={textColor}
							fontWeight='bold'
							minWidth='100%'
						>
							{name}
						</Text>
					</Flex>
				</Flex>
			</Td>

			<Td>
				<Flex direction='column'>
					<Text fontSize='md' color={textColor} fontWeight='bold'>
						{slug}
					</Text>
				</Flex>
			</Td>
			<Td>
				<Text fontSize='md' color={textColor} fontWeight='bold' pb='.5rem'>
					{teamAddress}
				</Text>
			</Td>
			<Td>
				<Text fontSize='md' color={textColor} fontWeight='bold' pb='.5rem'>
					{mainPhotographer}
				</Text>
			</Td>
			<Td>
				<Text fontSize='md' color={textColor} fontWeight='bold' pb='.5rem'>
					{physicalProduct ? 'Sim' : 'Não'}
				</Text>
			</Td>
			<Td pl='13px'>
				<Flex align='center' gap='16px' minWidth='100%'>
					<Button
						p='0px'
						bg='transparent'
						variant='no-hover'
						onClick={() =>
							NiceModal.show(EditTeam, {
								teamId: Number(id),
								teamInfo: props,
							})
						}
					>
						<EditIcon />
					</Button>
					<Button
						p='0px'
						bg='transparent'
						variant='no-hover'
						onClick={() =>
							NiceModal.show(Modal.Confirm, {
								title: 'Deseja excluir esse Time?',
								message:
									'Essa ação não pode ser desfeita. Todas as informações relacionadas a esse time serão excluídas.',
								buttonLabel: 'Excluir',
								onConfirm: () => deleteTeam({ id: Number(id) }),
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
