import React from 'react'
import { Scrollbars } from 'react-custom-scrollbars-2'
import { IoMenuOutline } from 'react-icons/io5'

import { Scrollbar } from '@/atoms'
import {
	Box,
	Flex,
	Drawer,
	DrawerBody,
	Icon,
	useColorModeValue,
	DrawerOverlay,
	useDisclosure,
	DrawerContent,
	DrawerCloseButton,
} from '@chakra-ui/react'

import SidebarContent from './Content'

interface SidebarProps {
	routes: Array<RoutesType>
}

function Sidebar({ routes }: SidebarProps) {
	const variantChange = '0.2s linear'
	const shadow = useColorModeValue(
		'14px 17px 40px 4px rgba(112, 144, 176, 0.08)',
		'unset'
	)
	const sidebarBg = useColorModeValue('white', 'navy.800')
	const sidebarMargins = '0px'

	return (
		<Box display={{ sm: 'none', xl: 'block' }} position='fixed' minH='100%'>
			<Box
				bg={sidebarBg}
				transition={variantChange}
				w='300px'
				h='100vh'
				m={sidebarMargins}
				minH='100%'
				overflowX='hidden'
				boxShadow={shadow}
			>
				<Scrollbars
					autoHide
					renderTrackVertical={Scrollbar.renderTrack}
					renderThumbVertical={Scrollbar.renderThumb}
					renderView={Scrollbar.renderView}
				>
					<SidebarContent routes={routes} />
				</Scrollbars>
			</Box>
		</Box>
	)
}

export function SidebarResponsive({ routes }: SidebarProps) {
	const sidebarBackgroundColor = useColorModeValue('white', 'navy.800')
	const menuColor = useColorModeValue('gray.400', 'white')
	const { isOpen, onOpen, onClose } = useDisclosure()
	const btnRef = React.useRef() as React.RefObject<HTMLDivElement>

	return (
		<Flex display={{ sm: 'flex', xl: 'none' }} alignItems='center'>
			<Flex ref={btnRef} w='max-content' h='max-content' onClick={onOpen}>
				<Icon
					as={IoMenuOutline}
					color={menuColor}
					my='auto'
					w='20px'
					h='20px'
					me='10px'
					_hover={{ cursor: 'pointer' }}
				/>
			</Flex>
			<Drawer
				isOpen={isOpen}
				onClose={onClose}
				placement={document.documentElement.dir === 'rtl' ? 'right' : 'left'}
				finalFocusRef={btnRef}
			>
				<DrawerOverlay />
				<DrawerContent w='285px' maxW='285px' bg={sidebarBackgroundColor}>
					<DrawerCloseButton
						zIndex='3'
						onClick={onClose}
						_focus={{ boxShadow: 'none' }}
						_hover={{ boxShadow: 'none' }}
					/>
					<DrawerBody maxW='285px' px='0rem' pb='0'>
						<Scrollbars
							autoHide
							renderTrackVertical={Scrollbar.renderTrack}
							renderThumbVertical={Scrollbar.renderThumb}
							renderView={Scrollbar.renderView}
						>
							<SidebarContent routes={routes} />
						</Scrollbars>
					</DrawerBody>
				</DrawerContent>
			</Drawer>
		</Flex>
	)
}

export default Sidebar
