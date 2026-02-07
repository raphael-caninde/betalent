import { useState } from 'react'
import { CgMoreO } from 'react-icons/cg'

import { useAppSelector } from '@/store/hooks'
import UploadImage from '@/views/Admin/Orders/components/UploadImage'
import {
	Box,
	Flex,
	Icon,
	Image,
	useColorModeValue,
	Menu,
	MenuButton,
	MenuList,
	MenuItem,
} from '@chakra-ui/react'
import NiceModal from '@ebay/nice-modal-react'

import CustomCard from '../CustomCard'

interface OrderCard {
	imageId: number
	orderId: number
	image: string
	takenAt: string
	imageCode: string
	treatedLink: string
	packDiscount: boolean
}

export default function OrderCard(props: OrderCard) {
	const {
		orderId,
		imageId,
		image,
		takenAt,
		imageCode,
		treatedLink,
		packDiscount,
	} = props
	const {
		auth: { user },
	} = useAppSelector((state) => state)
	const _user = user!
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
		<CustomCard
			onMouseEnter={() => setIsVisible(true)}
			onMouseLeave={() => setIsVisible(false)}
			transitionProperty='common'
			transitionDuration='normal'
			borderWidth='2px'
			borderColor={packDiscount ? styles.activeBorder : 'transparent'}
			bg={treatedLink ? styles.activeBackground : undefined}
			p={0}
		>
			<Flex direction={{ base: 'column' }} justify='center'>
				<Box position='relative'>
					<Image
						src={image}
						w='100%'
						h='100%'
						objectFit='cover'
						borderRadius='20px'
						loading='lazy'
						opacity={treatedLink ? 1 : 0.5}
					/>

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
							<MenuItem
								onClick={() =>
									NiceModal.show(UploadImage, {
										imageId,
										orderId,
										takenAt,
										imageCode,
									})
								}
							>
								{treatedLink ? 'Reenviar foto' : 'Enviar foto'}
							</MenuItem>
							{treatedLink ? (
								<MenuItem
									onClick={() => {
										const xhr = new XMLHttpRequest()

										xhr.open('GET', treatedLink)
										xhr.responseType = 'blob'
										xhr.onload = () => {
											if (xhr.status === 200) {
												const blob = xhr.response
												const imageUrl = URL.createObjectURL(blob)

												const link = document.createElement('a')

												link.href = imageUrl
												link.download = `${imageCode}.jpeg`

												document.body.appendChild(link)
												link.click()

												document.body.removeChild(link)
												URL.revokeObjectURL(imageUrl)
											}
										}
										xhr.send()
									}}
								>
									Baixar foto entregue
								</MenuItem>
							) : (
								<></>
							)}
							<MenuItem
								onClick={() => {
									window.open(
										`https://sofoto.com.br/${_user.team.slug}/galeria/detalhes/${imageId}`,
										'_blank',
										'noreferrer'
									)
								}}
							>
								Visualizar na plataforma
							</MenuItem>
						</MenuList>
					</Menu>
				</Box>
			</Flex>
		</CustomCard>
	)
}
