import { useState } from 'react'
import { CgMoreO } from 'react-icons/cg'
import { useParams } from 'react-router-dom'

import { Modal } from '@/components/organisms'
import { TagModel } from '@/models'
import { imageGroupService, previewService } from '@/services'
import { groupCreators } from '@/store/ducks/group'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import EditTags from '@/views/Admin/Event/components/EditTags'
import {
	Box,
	Flex,
	Icon,
	Image,
	Text,
	useColorModeValue,
	Menu,
	MenuButton,
	MenuList,
	MenuItem,
	Tag,
} from '@chakra-ui/react'
import NiceModal from '@ebay/nice-modal-react'

import CustomCard from '../CustomCard'

interface GalleryCard {
	id: number
	image: string
	fastGroup?: boolean
	name: string
	author: string
	tags: Array<TagModel.Preview>
	group: number | null
	confidence?: number
	aiTags?: string
}

export default function GalleryCard(props: GalleryCard) {
	const { id: eventId } = useParams()
	const {
		id,
		image,
		name,
		fastGroup,
		author,
		tags,
		group,
		aiTags,
		confidence,
	} = props

	const { execute: unMountGroup } = imageGroupService.unMount()
	const { execute: removeFromGroup } = imageGroupService.removeFromGroup()
	const { execute: remove } = previewService.remove()
	const { execute: appendGroup } = imageGroupService.append()

	const {
		items: groupedItems,
		isAddTagsMode,
		isDeleteMode,
	} = useAppSelector((state) => state.group)
	const dispatch = useAppDispatch()

	const isSelected = groupedItems.includes(id)

	const styles = {
		textColor: useColorModeValue('navy.700', 'white'),
		textColorTag: useColorModeValue('white', 'brand.500'),
		groupColorTag: useColorModeValue('red.600', 'white'),
		mainColor: useColorModeValue('#ffffff', 'navy.800'),
		secondaryColor: useColorModeValue('navy.800', '#ffffff'),
		activeBorder: useColorModeValue('navy.800', '#ffffff'),
		activeBackground: useColorModeValue('secondaryGray.100', 'brandScheme.900'),
	}

	const [isVisible, setIsVisible] = useState(false)

	function handleAddToGroupLocally(addTag?: boolean) {
		dispatch(groupCreators.add({ id, addTag: !!addTag }))
	}

	function handleRemoveFromGroupLocally() {
		dispatch(groupCreators.remove(id))
	}

	const isGrouping = groupedItems.length !== 0

	const handleCardClick = () => {
		if (isDeleteMode) {
			if (isSelected) {
				handleRemoveFromGroupLocally()
			} else {
				handleAddToGroupLocally()
			}

			return
		}

		if (!isGrouping) {
			if (fastGroup) {
				handleAddToGroupLocally()
			}

			return
		}

		if (isSelected) {
			handleRemoveFromGroupLocally()

			return
		}

		if (group && !isAddTagsMode) {
			void NiceModal.show(Modal.Confirm, {
				title: 'Realmente deseja agrupar as imagens?',
				message:
					'Ao confirmar, as imagens serão adicionadas automaticamente ao grupo da última imagem selecionada',
				buttonLabel: 'Adicionar',
				onConfirm: () =>
					appendGroup({
						eventId: Number(eventId),
						groupId: group,
						images: groupedItems,
					}),
			})

			return
		}
		handleAddToGroupLocally(isAddTagsMode)
	}

	return (
		<CustomCard
			p='20px'
			onMouseEnter={() => setIsVisible(true)}
			onMouseLeave={() => setIsVisible(false)}
			transitionProperty='common'
			transitionDuration='normal'
			borderColor={isSelected ? styles.activeBorder : 'transparent'}
			borderWidth='2px'
			opacity={
				isGrouping && group && !isAddTagsMode && !isDeleteMode ? '0.5' : 1
			}
			bg={isSelected ? styles.activeBackground : undefined}
			cursor={isGrouping ? 'pointer' : undefined}
			onClick={handleCardClick}
		>
			<Flex direction={{ base: 'column' }} justify='center'>
				<Box mb={{ base: '20px', '2xl': '20px' }} position='relative'>
					<Image
						src={image}
						w='100%'
						h='100%'
						style={{ maxHeight: '290px' }}
						objectFit='contain'
						borderRadius='20px'
						loading='lazy'
					/>

					{!isGrouping && (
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
								<MenuItem onClick={() => handleAddToGroupLocally(true)}>
									Iniciar adição de tags
								</MenuItem>

								{/* START LOCAL GROUP */}
								{!group && !isSelected && (
									<MenuItem onClick={() => handleAddToGroupLocally()}>
										Iniciar grupo
									</MenuItem>
								)}

								<MenuItem
									onClick={() =>
										NiceModal.show(EditTags, {
											tags,
											imageId: id,
											eventId: Number(eventId),
										})
									}
								>
									Editar Tags
								</MenuItem>

								{isSelected && (
									<MenuItem
										color='red.500'
										onClick={handleRemoveFromGroupLocally}
									>
										Remover do grupo
									</MenuItem>
								)}
								{/* END LOCAL GROUP */}

								{/* START API GROUP */}
								{group && (
									<MenuItem
										color='red.500'
										onClick={() =>
											NiceModal.show(Modal.Confirm, {
												title: 'Deseja desfazer esse grupo?',
												message:
													'As imagens continuaram existindo, porém o grupo será removido permanentemente.',
												buttonLabel: 'Desfazer',
												onConfirm: () =>
													unMountGroup({
														imageId: id,
														eventId: Number(eventId),
													}),
											})
										}
									>
										Desfazer grupo
									</MenuItem>
								)}
								{group && (
									<MenuItem
										color='red.500'
										onClick={() =>
											NiceModal.show(Modal.Confirm, {
												title: 'Deseja remover a imagem do grupo?',
												message:
													'As imagem continuaram existindo, porém será removida do grupo.',
												buttonLabel: 'Remover',
												onConfirm: () =>
													removeFromGroup({
														imageId: id,
														eventId: Number(eventId),
													}),
											})
										}
									>
										Remover do grupo
									</MenuItem>
								)}
								{/* END API GROUP */}

								<MenuItem
									color='red.500'
									onClick={() =>
										NiceModal.show(Modal.Confirm, {
											title: 'Deseja remover a imagem ?',
											message:
												'A imagem não poderá ser recuperada após a remoção.',
											buttonLabel: 'Remover',
											onConfirm: () =>
												remove({ id: Number(eventId), imageId: id }),
										})
									}
								>
									Remover Imagem
								</MenuItem>

								<MenuItem
									color='red.500'
									onClick={() => {
										dispatch(groupCreators.setDeleteMode(true))
										dispatch(groupCreators.add({ id, addTag: false }))
									}}
								>
									Iniciar exclusão de imagens
								</MenuItem>
							</MenuList>
						</Menu>
					)}
				</Box>

				<Flex
					wrap='wrap'
					alignItems='center'
					justifyContent='flex-end'
					gap='8px'
					mb='2'
				>
					{tags.map((tag) => (
						<Tag
							key={tag.title}
							size='sm'
							color={styles.textColorTag}
							backgroundColor={styles.secondaryColor}
						>
							{tag.title}
						</Tag>
					))}
					{group && (
						<Tag
							key={group}
							size='sm'
							color={styles.textColorTag}
							backgroundColor={styles.groupColorTag}
						>
							Agrupado
						</Tag>
					)}
				</Flex>

				<Flex flexDirection='column' justify='space-between' h='100%'>
					<Flex
						justify='space-between'
						direction={{
							base: 'row',
							md: 'column',
							lg: 'row',
							xl: 'column',
							'2xl': 'row',
						}}
						mb='auto'
					>
						<Flex direction='column'>
							<Text
								color={styles.textColor}
								fontSize={{
									base: 'xl',
									md: 'lg',
									lg: 'lg',
									xl: 'lg',
									'2xl': 'md',
									'3xl': 'lg',
								}}
								mb='5px'
								fontWeight='bold'
								me='14px'
							>
								{name}
							</Text>

							<Text
								color='secondaryGray.600'
								fontSize={{
									base: 'sm',
								}}
								fontWeight='400'
								me='14px'
							>
								{author}
							</Text>
						</Flex>
					</Flex>
					<Flex justifyContent='space-between'>
						<Text
							color='secondaryGray.600'
							fontSize={{
								base: 'sm',
							}}
							fontWeight='400'
							me='14px'
						>
							{aiTags}
						</Text>

						<Text
							color='secondaryGray.600'
							fontSize={{
								base: 'sm',
							}}
							fontWeight='400'
							me='14px'
						>
							{confidence && `${Math.round(confidence * 100)}%`}
						</Text>
					</Flex>
				</Flex>
			</Flex>
		</CustomCard>
	)
}
