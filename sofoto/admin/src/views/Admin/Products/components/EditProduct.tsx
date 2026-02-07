import { useEffect } from 'react'
import { useForm } from 'react-hook-form'

import { ProductModel } from '@/models'
import ProductSchema from '@/schemas/Product'
import productService from '@/services/productService'
import {
	Button,
	Flex,
	FormControl,
	FormErrorMessage,
	FormLabel,
	Input,
	ModalBody,
	ModalCloseButton,
	ModalContent,
	ModalFooter,
	ModalHeader,
	ModalOverlay,
	Modal as ModalPrimitive,
	useColorModeValue,
} from '@chakra-ui/react'
import NiceModal, { useModal } from '@ebay/nice-modal-react'
import { yupResolver } from '@hookform/resolvers/yup'

const messages = {
	title: 'Editar Produto',
	priceInput: 'Preço',
	PriceInputPlaceholder: 'Preço',
	daysToDeliverInput: 'Prazo de entrega',
	daysToDeliverInputPlaceholder: 'Prazo de entrega',
	close: 'Fechar',
}

const EditProduct = NiceModal.create<{
	productId: number
	productInfo: {
		price?: number
		daysToDeliver?: number
	}
}>(({ productId, productInfo }) => {
	const modal = useModal()

	const { execute: UpdateProduct, isLoading } = productService.editProduct({
		id: productId,
		body: {
			price: productInfo.price,
			daysToDeliver: productInfo.daysToDeliver,
		},
	})

	const {
		handleSubmit,
		register,
		formState: { errors },
		reset,
		setValue,
	} = useForm<ProductModel.Create>({
		resolver: yupResolver(ProductSchema.update),
		mode: 'all',
	})

	async function onClose() {
		reset()
		await modal.hide()
		modal.remove()
	}

	useEffect(() => {
		if (modal.visible) {
			setValue('price', productInfo.price as number)
			setValue('daysToDeliver', productInfo.daysToDeliver as number)
		}
	}, [productInfo, modal.visible, setValue])

	const onSubmit = handleSubmit(async (data) => {
		await UpdateProduct(data, () => {
			void onClose()

			reset()
		})
	})

	const colors = {
		textInput: useColorModeValue('navy.700', 'white'),
		textInputPlaceholder: useColorModeValue('gray.400', 'gray.500'),
	}

	return (
		<ModalPrimitive onClose={onClose} isOpen={modal.visible} isCentered>
			<ModalOverlay />
			<form onSubmit={onSubmit}>
				<ModalContent
					maxWidth={{ base: '95%', md: '600px' }}
					maxH={{ base: '75%' }}
					overflowY='auto'
				>
					<ModalHeader display='flex' alignItems='center' gap='8px'>
						{messages.title}
					</ModalHeader>
					<ModalCloseButton />
					<ModalBody>
						<Flex gap='12px' direction='column'>
							<FormControl isInvalid={!!errors.price}>
								<FormLabel>{messages.priceInput}</FormLabel>
								<Input
									placeholder='price'
									{...register('price')}
									_placeholder={{
										color: colors.textInputPlaceholder,
									}}
									textColor={colors.textInput}
								/>
								<FormErrorMessage>{errors.price?.message}</FormErrorMessage>
							</FormControl>

							<FormControl isInvalid={!!errors.daysToDeliver}>
								<FormLabel>{messages.daysToDeliverInput}</FormLabel>
								<Input
									placeholder='prazo de entrega'
									{...register('daysToDeliver')}
									_placeholder={{
										color: colors.textInputPlaceholder,
									}}
									textColor={colors.textInput}
								/>
								<FormErrorMessage>
									{errors.daysToDeliver?.message}
								</FormErrorMessage>
							</FormControl>
						</Flex>
					</ModalBody>
					<ModalFooter mt='24px' gap='16px'>
						<Button
							isLoading={isLoading}
							variant='brand'
							type='submit'
							disabled={isLoading}
						>
							{messages.title}
						</Button>
						<Button onClick={onClose} variant='light'>
							{messages.close}
						</Button>
					</ModalFooter>
				</ModalContent>
			</form>
		</ModalPrimitive>
	)
})

export default EditProduct
