import React from 'react'
import Masonry, { ResponsiveMasonry } from 'react-responsive-masonry'
import { useParams } from 'react-router-dom'

import { OrderCard } from '@/components/atoms'
import ProductOrderCard from '@/components/atoms/ProductOrderCard'
import { ItemsDivided } from '@/components/molecules'
import { Modal } from '@/components/organisms'
import { Formatters } from '@/helpers'
import { useNavigationName } from '@/hooks'
import { orderRepository } from '@/repositories'
import { OrderService } from '@/services'
import orderService from '@/services/orderService'
import { useAppSelector } from '@/store/hooks'
import { Loading } from '@/views/Loading'
import { CheckIcon, WarningIcon } from '@chakra-ui/icons'
import { Box, Button, Center, Flex, Heading, useToast } from '@chakra-ui/react'
import NiceModal from '@ebay/nice-modal-react'

export default function Order() {
	const navigationName = useNavigationName()
	const {
		auth: { user },
	} = useAppSelector((state) => state)
	const { id: orderId } = useParams()
	const _user = user!
	const { data: orderInfo, isLoading: isLoadingOrder } = orderService.showOrder(
		{
			id: Number(orderId),
		}
	)

	const { data: listImages } = orderRepository.useListImagesQuery({
		id: Number(orderId),
	})

	const { data: listProducts } = orderRepository.useListProductsQuery({
		id: Number(orderId),
	})

	const { execute: deliveredOrder } = OrderService.delivered({
		id: Number(orderId),
	})

	const { execute: getQRCode } = orderService.getQRCode({
		id: Number(orderId),
	})

	const { execute: markAsPaid } = OrderService.markAsPaid({
		id: Number(orderId),
		type: orderInfo?.type || 'image',
	})

	const [dispatchedPost] = orderRepository.useDispatchedMutation()
	const toast = useToast()

	const handleDispatched = async (tracking: string) => {
		try {
			await dispatchedPost({ id: Number(orderId), tracking }).unwrap()

			toast({
				title: 'Evento entregue',
				description: 'O evento foi entregue com sucesso.',
				status: 'success',
				duration: 4500,
				isClosable: true,
			})
		} catch (error) {
			toast({
				title: 'Erro ao entregar pedido.',
				description:
					'Ocorreu um erro ao entregar o pedido. Por favor, tente novamente.',
				status: 'error',
				duration: 4500,
				isClosable: true,
			})
		}
	}

	if (!orderInfo || isLoadingOrder) {
		return <Loading minH='calc(100vh - 130px)' />
	}

	const items = [
		{
			title: orderInfo?.client?.name,
			subtitle: 'Cliente',
			titleLink: `/clientes/${orderInfo.client.id}`,
		},
		{
			title: Formatters.date(orderInfo.createdAt, 1),
			subtitle: 'Data',
		},
	]

	if (orderInfo.client?.cpf && ['master'].includes(_user.role)) {
		items.push({
			title: Formatters.cpf(orderInfo.client.cpf),
			subtitle: 'CPF',
		})
	}

	if (orderInfo?.endToEndId && ['master'].includes(_user.role)) {
		items.push({
			title: orderInfo?.endToEndId,
			subtitle: 'ID do pagamento',
		})
	}

	return (
		<>
			<Box pt={{ base: '130px', md: '80px', xl: '80px' }}>
				<Center>
					<Heading>{navigationName}</Heading>
				</Center>

				<ItemsDivided items={items} />
				<Flex
					gap='10px'
					w='100%'
					mt='10px'
					direction={{ base: 'column', sm: 'row' }}
					flexWrap='wrap'
				>
					{listProducts &&
						listProducts.productsList.length > 0 &&
						orderInfo.client.addresses && (
							<Button
								variant='brand'
								width={{ md: 'max-content' }}
								mb='1rem'
								mr='0'
								onClick={() =>
									NiceModal.show(Modal.Address, {
										title: 'Endereço',
										message: '',
										variant: 'brand',
										address: orderInfo.client.addresses,
									})
								}
							>
								Ver Endereço
							</Button>
						)}
					{orderInfo.status !== 'delivered' && (
						<Button
							variant='brand'
							width={{ md: 'max-content' }}
							leftIcon={<CheckIcon />}
							isDisabled={
								listImages
									? !(
											listImages?.filter((image) => !!image.treatedLink)
												.length === listImages.length
									  )
									: true
							}
							mb='1rem'
							mr='0'
							onClick={() =>
								NiceModal.show(Modal.Confirm, {
									title: 'Deseja entregar esse pedido?',
									message: 'Essa ação não pode ser desfeita.',
									buttonLabel: 'Entregar',
									variant: 'brand',
									onConfirm: () => deliveredOrder(),
								})
							}
						>
							Entregar Pedido
						</Button>
					)}

					{orderInfo.status !== 'dispatched' &&
						listProducts &&
						listProducts.productsList.length > 0 && (
							<Button
								variant='brand'
								width={{ md: 'max-content' }}
								leftIcon={<CheckIcon />}
								isDisabled={!listProducts}
								mb='1rem'
								mr='0'
								onClick={() =>
									NiceModal.show(Modal.ConfirmInputValue, {
										title: 'Deseja despachar esse pedido?',
										message: 'Essa ação não pode ser desfeita.',
										buttonLabel: 'Despachar',
										variant: 'brand',
										onConfirm: (e: string) => handleDispatched(e),
									})
								}
							>
								Despachar Pedido
							</Button>
						)}
					{['pending', 'awaiting_payment'].includes(orderInfo.status) && (
						<Button
							variant='solid'
							width={{ md: 'max-content' }}
							leftIcon={<CheckIcon />}
							mb='1rem'
							mr='auto'
							onClick={() => getQRCode()}
						>
							QR code
						</Button>
					)}
					{['admin', 'master'].includes(_user.role) &&
						orderInfo.status !== 'paid' && (
							<Button
								variant='solid'
								color='red.500'
								width={{ md: 'max-content' }}
								leftIcon={<WarningIcon />}
								mb='1rem'
								ml='auto'
								onClick={() =>
									NiceModal.show(Modal.Confirm, {
										title: 'Deseja marcar esse pedido como pago?',
										message: 'Essa ação não pode ser desfeita.',
										buttonLabel: 'Marcar',
										variant: 'brand',
										onConfirm: () => markAsPaid(),
									})
								}
							>
								Marcar como pago
							</Button>
						)}
				</Flex>
				{listImages && listImages.length > 0 ? (
					<Box mt='10'>
						<ResponsiveMasonry
							columnsCountBreakPoints={{ 350: 1, 750: 2, 900: 3 }}
						>
							<Masonry gutter='16px'>
								{listImages.map(
									({
										id,
										packDiscount,
										takenAt,
										previewLink,
										treatedLink,
										code,
									}) => (
										<React.Fragment key={`gallery-card-${id}`}>
											<OrderCard
												imageId={id}
												orderId={Number(orderId)}
												takenAt={takenAt}
												imageCode={code}
												image={Formatters.imageLink('preview', previewLink)}
												treatedLink={treatedLink}
												packDiscount={packDiscount}
											/>
										</React.Fragment>
									)
								)}
							</Masonry>
						</ResponsiveMasonry>
					</Box>
				) : (
					<Box mt='10'>
						<ResponsiveMasonry
							columnsCountBreakPoints={{ 350: 1, 750: 2, 900: 3 }}
						>
							<Masonry gutter='16px'>
								{listProducts && listProducts.productsList.length > 0 ? (
									listProducts.productsList.map(
										({
											productName,
											imageUrl,
											productId,
											imageDate,
											imageName,
											productSize,
										}) => (
											<React.Fragment key={`gallery-card-${productName}`}>
												<ProductOrderCard
													productName={productName as string}
													image={imageUrl}
													productId={productId}
													orderId={orderId}
													imageDate={imageDate}
													imageName={imageName}
													trackingLink={listProducts.trackingLink}
													productSize={productSize || ''}
												/>
											</React.Fragment>
										)
									)
								) : (
									<></>
								)}
							</Masonry>
						</ResponsiveMasonry>
					</Box>
				)}
			</Box>
		</>
	)
}
