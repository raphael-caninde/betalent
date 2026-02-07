import { useState } from 'react'
import { CgMoreO } from 'react-icons/cg'

import { Formatters } from '@/helpers'
import orderService from '@/services/orderService'
import {
	Box,
	Flex,
	Icon,
	Image,
	Menu,
	MenuButton,
	MenuItem,
	MenuList,
	Text,
	useColorModeValue,
} from '@chakra-ui/react'

interface ProductOrderCard {
	productName: string
	image: string
	imageName: string
	imageDate: string
	orderId?: string
	productId: number
	trackingLink: string | null
	productSize: string
}

export default function ProductOrderCard(props: ProductOrderCard) {
	const {
		productName,
		image,
		orderId,
		productId,
		imageName,
		imageDate,
		trackingLink,
		productSize,
	} = props
	const { execute: donwloadImage } = orderService.downloadImage({
		productId,
		orderId: Number(orderId),
		imageName,
	})

	const styles = {
		textColor: useColorModeValue('navy.700', 'white'),
		textColorTag: useColorModeValue('white', 'brand.500'),
		mainColor: useColorModeValue('#ffffff', 'navy.800'),
		secondaryColor: useColorModeValue('navy.800', '#ffffff'),
		activeBorder: useColorModeValue('navy.800', '#ffffff'),
		activeBackground: useColorModeValue('secondaryGray.100', 'brandScheme.900'),
	}

	const [isVisible, setIsVisible] = useState(false)

	return (
		<Box css={{ position: 'relative' }} background='white' borderRadius='20px'>
			{image && image.length > 0 ? (
				<Flex direction='column'>
					<Image
						onMouseEnter={() => setIsVisible(true)}
						onMouseLeave={() => setIsVisible(false)}
						src={image}
						w='100%'
						h='100%'
						objectFit='cover'
						borderRadius='20px'
						loading='lazy'
					/>

					<Text m={5} mb={0} fontSize='24' fontWeight='bold' as='span'>
						{productName}
					</Text>

					<Text m={5} my={1} fontSize='18' fontWeight='normal' as='span'>
						<strong>Imagem: </strong>
						{imageName}
					</Text>

					{productSize && (
						<Text m={5} my={1} fontSize='18' fontWeight='normal' as='span'>
							<strong>Tamanho: </strong>
							{productSize}
						</Text>
					)}

					<Text m={5} my={1} fontSize='18' fontWeight='normal' as='span'>
						<strong>Data: </strong>
						{Formatters.date(imageDate, 4)}
					</Text>

					{trackingLink && (
						<Text m={5} my={1} fontSize='18' fontWeight='normal' as='span'>
							<strong>Rastreamento: </strong>
							{trackingLink}
						</Text>
					)}

					<Menu>
						<MenuButton
							opacity={{ base: 1, lg: isVisible ? 1 : 0 }}
							position='absolute'
							bg={styles.mainColor}
							p='0px !important'
							top='14px'
							right='14px'
							borderRadius='50%'
							minW='36px'
							h='36px'
							css={{
								span: {
									display: 'flex',
									alignItems: 'center',
									justifyContent: 'center',
								},
							}}
						>
							<Icon
								w='30px'
								h='30px'
								as={CgMoreO}
								color={styles.secondaryColor}
							/>
						</MenuButton>

						<MenuList>
							{image ? (
								<MenuItem
									onClick={async () => {
										await donwloadImage()
									}}
								>
									Baixar foto
								</MenuItem>
							) : (
								<></>
							)}
						</MenuList>
					</Menu>
				</Flex>
			) : (
				<Text fontSize='24' fontWeight='bold' as='span' mr={2}>
					{productName}
				</Text>
			)}
		</Box>
	)
}
