import React from 'react'

import { Modal } from '@/components/organisms'
import { userService } from '@/services'
import {
	CheckCircleIcon,
	DeleteIcon,
	EditIcon,
	NotAllowedIcon,
} from '@chakra-ui/icons'
import {
	Avatar,
	Button,
	Flex,
	Tag,
	Td,
	Text,
	Tr,
	useColorModeValue,
} from '@chakra-ui/react'
import NiceModal from '@ebay/nice-modal-react'

import EditUser from './EditUser'

interface ITablesTableRow {
	id: number
	logo?: string
	name: string
	email: string
	uploads: number
	isActive: boolean
	role: string
	camera: string
}

export default function TablesTableRow(props: ITablesTableRow) {
	const { id, email, name, uploads, logo, role, isActive, camera } = props
	const textColor = useColorModeValue('gray.700', 'white')

	const { execute: deleteUser } = userService.delete({
		id: Number(id),
	})

	const { execute: activateUser } = userService.activate({
		id: Number(id),
	})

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
						{email}
					</Text>
				</Flex>
			</Td>

			<Td>
				<Flex direction='column'>
					<Text fontSize='md' color={textColor} fontWeight='bold'>
						{camera ?? '--'}
					</Text>
				</Flex>
			</Td>
			<Td>
				<Text fontSize='md' color={textColor} fontWeight='bold' pb='.5rem'>
					{uploads}
				</Text>
			</Td>
			<Td>
				<Text
					fontSize='md'
					color={textColor}
					fontWeight='bold'
					pb='.5rem'
					textTransform='capitalize'
				>
					{role}
				</Text>
			</Td>
			<Td>
				<Tag
					size='lg'
					colorScheme={isActive ? 'green' : 'red'}
					borderRadius='lg'
				>
					<Text fontSize='md' color={textColor} textTransform='capitalize'>
						{isActive ? 'Ativo' : 'Inativo'}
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
							NiceModal.show(EditUser, {
								userId: Number(id),
								userInfo: props,
							})
						}
					>
						<EditIcon />
					</Button>
					{isActive ? (
						<Button
							p='0px'
							bg='transparent'
							variant='no-hover'
							onClick={() =>
								NiceModal.show(Modal.Confirm, {
									title: 'Deseja inativar esse usuário?',
									message: 'As imagens do usuário continuarão normalmente',
									buttonLabel: 'Inativar',
									onConfirm: () => deleteUser(false),
								})
							}
						>
							<NotAllowedIcon color='red.500' />
						</Button>
					) : (
						<Button
							p='0px'
							bg='transparent'
							variant='no-hover'
							onClick={() =>
								NiceModal.show(Modal.Confirm, {
									title: 'Deseja ativar esse usuário?',
									message: 'Tem certeza que deseja ativar este usuário?',
									buttonLabel: 'Ativar',
									onConfirm: () => activateUser(),
								})
							}
						>
							<CheckCircleIcon color='green.500' />
						</Button>
					)}
					<Button
						p='0px'
						bg='transparent'
						variant='no-hover'
						onClick={() =>
							NiceModal.show(Modal.Confirm, {
								title: 'Deseja excluir esse usuário?',
								message:
									'Essa ação não pode ser desfeita. As imagens do usuário serão excluídas.',
								buttonLabel: 'Excluir',
								onConfirm: () => deleteUser(true),
							})
						}
					>
						<DeleteIcon color='red.900' />
					</Button>
				</Flex>
			</Td>
		</Tr>
	)
}
