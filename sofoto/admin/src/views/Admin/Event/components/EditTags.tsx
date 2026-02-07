import { useEffect } from 'react'

import { CustomSelect } from '@/components/atoms'
import { useTags } from '@/hooks'
import { TagModel } from '@/models'
import { filtersService, previewService } from '@/services'
import {
	Button,
	Modal as ModalPrimitive,
	ModalBody,
	ModalCloseButton,
	ModalContent,
	ModalFooter,
	ModalHeader,
	ModalOverlay,
	FormLabel,
	FormControl,
	Flex,
} from '@chakra-ui/react'
import NiceModal, { useModal } from '@ebay/nice-modal-react'

const EditTags = NiceModal.create<{
	eventId: number
	tags: Array<TagModel.Preview>
	imageId: number
}>(({ eventId, tags, imageId }) => {
	const { execute: editTags, isLoading } = previewService.editTags()

	const { genericTags, mainTypeTags, subTypeTags } = useTags()

	const { generic, mainTypes, subTypes } = filtersService.listAllTags({
		mainTypeId: mainTypeTags?.selected?.value,
	})

	const modal = useModal()

	async function onClose() {
		await modal.hide()
		modal.remove()
	}

	useEffect(() => {
		const groupedGenericTags: Array<Option<number>> = []

		tags.forEach((tag) => {
			const formattedTag = { label: tag.title, value: tag.id }

			switch (tag.type) {
				case 'generic':
					groupedGenericTags.push(formattedTag)
					break

				case 'mainType':
					mainTypeTags.dispatch(formattedTag)
					break

				case 'subType':
					subTypeTags.dispatch(formattedTag)
					break

				default: {
					break
				}
			}
		})

		genericTags.dispatch(groupedGenericTags)

		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [tags])

	function onSubmit() {
		if (!mainTypeTags.selected || (subTypes && !subTypeTags.selected)) {
			return
		}

		void editTags({
			id: Number(eventId),
			imageId,
			tags: {
				generic: genericTags.selected
					? genericTags.selected.map(({ value }) => value)
					: [],
				mainType: mainTypeTags.selected.value,
				subType: subTypeTags?.selected?.value,
			},
		})
	}

	return (
		<ModalPrimitive onClose={onClose} isOpen={modal.visible} isCentered>
			<ModalOverlay />
			<ModalContent
				maxWidth={{ base: '95%', md: '600px' }}
				maxH={{ base: '75%' }}
				overflowY='auto'
			>
				<ModalHeader display='flex' alignItems='center' gap='8px'>
					Editar Tags
				</ModalHeader>
				<ModalCloseButton />
				<ModalBody>
					<Flex gap='12px' direction='column'>
						<FormControl>
							<FormLabel>Tipo da moto</FormLabel>
							<CustomSelect
								placeholder='Selecione um tipo'
								variant='filled'
								value={mainTypeTags.selected}
								onChange={(newValue) => {
									mainTypeTags.dispatch(
										newValue as typeof mainTypeTags.selected
									)
									subTypeTags.reset()
								}}
								options={mainTypes}
							/>
						</FormControl>

						{mainTypeTags.selected && subTypes && (
							<FormControl>
								<FormLabel>Subtipo da moto</FormLabel>
								<CustomSelect
									placeholder='Selecione um subtipo'
									variant='filled'
									value={subTypeTags.selected}
									onChange={(newValue) =>
										subTypeTags.dispatch(
											newValue as typeof subTypeTags.selected
										)
									}
									options={subTypes}
								/>
							</FormControl>
						)}

						<FormControl>
							<FormLabel>Tags</FormLabel>
							<CustomSelect
								isStatic
								placeholder='Selecione uma ou mais tags'
								variant='filled'
								isMulti
								value={genericTags.selected}
								onChange={(newValue) =>
									genericTags.dispatch(newValue as typeof genericTags.selected)
								}
								options={generic}
							/>
						</FormControl>
					</Flex>
				</ModalBody>
				<ModalFooter mt='24px' gap='16px'>
					<Button
						isLoading={isLoading}
						variant='brand'
						isDisabled={
							!mainTypeTags.selected || (subTypes && !subTypeTags.selected)
						}
						onClick={onSubmit}
					>
						Editar Tags
					</Button>
					<Button onClick={onClose} variant='light'>
						Fechar
					</Button>
				</ModalFooter>
			</ModalContent>
		</ModalPrimitive>
	)
})

export default EditTags
