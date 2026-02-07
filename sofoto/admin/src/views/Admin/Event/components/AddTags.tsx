import { CustomSelect } from '@/components/atoms'
import { useTags } from '@/hooks'
import { filtersService, previewService } from '@/services'
import { useAppSelector } from '@/store/hooks'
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

const AddTags = NiceModal.create(() => {
	const { items } = useAppSelector((state) => state.group)

	const { genericTags } = useTags()

	const { execute: addTags, isLoading } = previewService.addTags()

	const { generic } = filtersService.listAllTags()

	const modal = useModal()

	async function onClose() {
		await modal.hide()
		modal.remove()
	}

	function onSubmit() {
		if (!genericTags.selected?.length) {
			return
		}

		void addTags({
			images: items,
			tags: genericTags.selected.map(({ value }) => value),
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
					Adicionar Tags
				</ModalHeader>
				<ModalCloseButton />
				<ModalBody>
					<Flex gap='12px' direction='column'>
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
						isDisabled={!genericTags.selected?.length}
						onClick={onSubmit}
					>
						Adicionar Tags
					</Button>
					<Button onClick={onClose} variant='light'>
						Fechar
					</Button>
				</ModalFooter>
			</ModalContent>
		</ModalPrimitive>
	)
})

export default AddTags
