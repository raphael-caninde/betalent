import React, { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useSelector } from 'react-redux'

import { PriceModel } from '@/models'
import PriceSchema from '@/schemas/Price'
import priceService from '@/services/priceService'
import { RootState } from '@/store'
import {
	Button,
	Flex,
	FormControl,
	FormLabel,
	Input,
	ModalBody,
	ModalCloseButton,
	ModalContent,
	ModalFooter,
	ModalHeader,
	ModalOverlay,
	Modal as ModalPrimitive,
} from '@chakra-ui/react'
import NiceModal, { useModal } from '@ebay/nice-modal-react'
import { yupResolver } from '@hookform/resolvers/yup'

const StorePrice = NiceModal.create<{
	priceValues: PriceModel.PriceType | undefined
}>(({ priceValues }) => {
	const modal = useModal()

	const teamId = useSelector((state: RootState) => state?.auth?.user?.team.id)

	const { execute: createNewPrices, isLoading } = priceService.createPrice()

	const { handleSubmit, reset, register, setValue } =
		useForm<PriceModel.PriceCreate>({
			resolver: yupResolver(PriceSchema.create),
			mode: 'all',
		})

	async function onClose() {
		reset()

		await modal.hide()
		modal.remove()
	}

	const onSubmit = handleSubmit(async (data) => {
		await createNewPrices(
			{
				teamId: teamId as number,
				normalPrice: data.normalPrice,
				thirtyDaysPrice: data.thirtyDaysPrice,
				sixtyDaysPrice: data.sixtyDaysPrice,
				twoImagesPercentage: data.twoImagesPercentage,
				threeImagesPercentage: data.threeImagesPercentage,
				fourImagesPercentage: data.fourImagesPercentage,
				fiveImagesPercentage: data.fiveImagesPercentage,
				sixImagesPercentage: data.sixImagesPercentage,
			},
			() => {
				reset()
				void onClose()
			}
		)
	})

	useEffect(() => {
		if (priceValues && priceValues.normalPrice) {
			setValue('normalPrice', Number(priceValues.normalPrice))
			setValue(
				'threeImagesPercentage',
				Number(priceValues.threeImagesPercentage)
			)
			setValue('fourImagesPercentage', Number(priceValues.fourImagesPercentage))
			setValue('fiveImagesPercentage', Number(priceValues.fiveImagesPercentage))
			setValue('sixImagesPercentage', Number(priceValues.sixImagesPercentage))
			setValue('sixtyDaysPrice', Number(priceValues.sixtyDaysPrice))
			setValue('thirtyDaysPrice', Number(priceValues.thirtyDaysPrice))
			setValue('twoImagesPercentage', Number(priceValues.twoImagesPercentage))
		}
	}, [priceValues, setValue])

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
						{priceValues ? 'Editar preços' : 'Adicionar preços'}
					</ModalHeader>
					<ModalCloseButton />
					<ModalBody>
						<Flex gap='12px' direction='column'>
							<FormControl>
								<FormLabel>Preço normal</FormLabel>
								<Input
									{...register('normalPrice', {
										min: { value: 0, message: 'O valor mínimo é 0' },
										max: { value: 100, message: 'O valor máximo é 100' },
									})}
									type='number'
									step={0.01}
									name='normalPrice'
									placeholder='Preço'
									textColor='black'
									min={0}
									max={100}
								/>
							</FormControl>

							<FormControl>
								<FormLabel>Preço 21 dias</FormLabel>
								<Input
									{...register('thirtyDaysPrice', {
										min: { value: 0, message: 'O valor mínimo é 0' },
										max: { value: 100, message: 'O valor máximo é 100' },
									})}
									type='number'
									step={0.01}
									name='thirtyDaysPrice'
									placeholder='Preço'
									textColor='black'
									min={0}
									max={100}
								/>
							</FormControl>
							<FormControl>
								<FormLabel>Preço 30 dias</FormLabel>
								<Input
									{...register('sixtyDaysPrice', {
										min: { value: 0, message: 'O valor mínimo é 0' },
										max: { value: 100, message: 'O valor máximo é 100' },
									})}
									type='number'
									step={0.01}
									name='sixtyDaysPrice'
									placeholder='Preço'
									textColor='black'
									min={0}
									max={100}
								/>
							</FormControl>

							<FormControl>
								<FormLabel>2 fotos - %</FormLabel>
								<Input
									{...register('twoImagesPercentage', {
										min: { value: 0, message: 'O valor mínimo é 0' },
										max: { value: 100, message: 'O valor máximo é 100' },
									})}
									type='number'
									step={0.01}
									name='twoImagesPercentage'
									placeholder='Porcentagem de desconto'
									textColor='black'
									min={0}
									max={100}
								/>
							</FormControl>

							<FormControl>
								<FormLabel>3 fotos - %</FormLabel>
								<Input
									{...register('threeImagesPercentage', {
										min: { value: 0, message: 'O valor mínimo é 0' },
										max: { value: 100, message: 'O valor máximo é 100' },
									})}
									type='number'
									step={0.01}
									name='threeImagesPercentage'
									placeholder='Porcentagem de desconto'
									textColor='black'
									min={0}
									max={100}
								/>
							</FormControl>

							<FormControl>
								<FormLabel>4 fotos - %</FormLabel>
								<Input
									{...register('fourImagesPercentage', {
										min: { value: 0, message: 'O valor mínimo é 0' },
										max: { value: 100, message: 'O valor máximo é 100' },
									})}
									type='number'
									step={0.01}
									name='fourImagesPercentage'
									placeholder='Porcentagem de desconto'
									textColor='black'
									min={0}
									max={100}
								/>
							</FormControl>

							<FormControl>
								<FormLabel>5 fotos - %</FormLabel>
								<Input
									{...register('fiveImagesPercentage', {
										min: { value: 0, message: 'O valor mínimo é 0' },
										max: { value: 100, message: 'O valor máximo é 100' },
									})}
									type='number'
									step={0.01}
									name='fiveImagesPercentage'
									placeholder='Porcentagem de desconto'
									textColor='black'
									min={0}
									max={100}
								/>
							</FormControl>

							<FormControl>
								<FormLabel>6 fotos - %</FormLabel>
								<Input
									{...register('sixImagesPercentage', {
										min: { value: 0, message: 'O valor mínimo é 0' },
										max: { value: 100, message: 'O valor máximo é 100' },
									})}
									type='number'
									step={0.01}
									name='sixImagesPercentage'
									placeholder='Porcentagem de desconto'
									textColor='black'
									min={0}
									max={100}
								/>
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
							{priceValues ? 'Editar' : 'Adicionar'}
						</Button>
						<Button onClick={onClose} variant='light'>
							Fechar
						</Button>
					</ModalFooter>
				</ModalContent>
			</form>
		</ModalPrimitive>
	)
})

export default StorePrice
