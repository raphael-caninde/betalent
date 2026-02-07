import { IoMdMoon, IoMdSunny } from 'react-icons/io'
import { useNavigate } from 'react-router-dom'

import routes from '@/router/routes'
import { useAppSelector } from '@/store/hooks'
import {
	Avatar,
	Button,
	Flex,
	Icon,
	Menu,
	MenuButton,
	MenuItem,
	MenuList,
	Text,
	useColorModeValue,
	useColorMode,
} from '@chakra-ui/react'

import { SidebarResponsive } from '../../Sidebar'

export default function AdminNavbarLinks() {
	const {
		auth: { user },
	} = useAppSelector((state) => state)
	const navigate = useNavigate()

	const { colorMode, toggleColorMode } = useColorMode()
	const navbarIcon = useColorModeValue('gray.400', 'white')
	const menuBg = useColorModeValue('white', 'navy.800')
	const textColor = useColorModeValue('secondaryGray.900', 'white')
	const borderColor = useColorModeValue('#E6ECFA', 'rgba(135, 140, 189, 0.3)')

	const shadow = useColorModeValue(
		'14px 17px 40px 4px rgba(112, 144, 176, 0.18)',
		'14px 17px 40px 4px rgba(112, 144, 176, 0.06)'
	)

	const _user = user!

	return (
		<Flex
			w={{ sm: '100%', md: 'auto' }}
			alignItems='center'
			flexDirection='row'
			bg={menuBg}
			flexWrap='unset'
			p='10px'
			borderRadius='30px'
			boxShadow={shadow}
		>
			<SidebarResponsive routes={routes} />
			<Menu>
				<MenuButton p='0px'>
					<Avatar
						_hover={{ cursor: 'pointer' }}
						color='white'
						name={_user.name}
						src={_user.profilePicture || undefined}
						bg='#11047A'
						size='sm'
						w='40px'
						h='40px'
					/>
				</MenuButton>

				<MenuList
					boxShadow={shadow}
					p='0px'
					mt='10px'
					borderRadius='20px'
					bg={menuBg}
					border='none'
				>
					<Flex w='100%' mb='0px'>
						<Text
							ps='20px'
							pt='16px'
							pb='10px'
							w='100%'
							borderBottom='1px solid'
							borderColor={borderColor}
							fontSize='sm'
							fontWeight='700'
							color={textColor}
						>
							👋&nbsp; Olá, {_user.name}
						</Text>
					</Flex>

					<Flex flexDirection='column' p='10px'>
						<MenuItem
							_hover={{ bg: 'none' }}
							_focus={{ bg: 'none' }}
							_dark={{ bg: 'none' }}
							borderRadius='8px'
							px='14px'
							onClick={() => navigate('/perfil')}
						>
							<Text fontSize='sm'>Perfil</Text>
						</MenuItem>

						<MenuItem
							_hover={{ bg: 'none' }}
							_focus={{ bg: 'none' }}
							_dark={{ bg: 'none' }}
							color='red.400'
							borderRadius='8px'
							px='14px'
							onClick={() => {
								navigate('/sair')
							}}
						>
							<Text fontSize='sm'>Sair</Text>
						</MenuItem>
					</Flex>
				</MenuList>
			</Menu>

			<Button
				variant='no-hover'
				bg='transparent'
				p='0px'
				minW='unset'
				minH='unset'
				h='18px'
				w='max-content'
				ml='10px'
				onClick={toggleColorMode}
			>
				<Icon
					h='18px'
					w='18px'
					color={navbarIcon}
					as={colorMode === 'light' ? IoMdMoon : IoMdSunny}
				/>
			</Button>
		</Flex>
	)
}
