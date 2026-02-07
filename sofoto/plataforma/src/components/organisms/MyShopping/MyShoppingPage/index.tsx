'use client'

import {
	BannerPhisicalProducts,
	Button,
	Container,
	Icon,
	Tab,
	Tags,
} from '@/components/atoms'

import Link from 'next/link'

import * as S from './styles'
import { useEffect, useState } from 'react'
import orderService from '@/services/orderService'
import { useSession } from 'next-auth/react'
import { OrderResponse } from '@/models/order.model'
import { PREVIEW_URL } from '@/constants/appConfig'
import PaymentService from '@/services/paymentServices'
import { toast } from 'react-hot-toast'
import ImageOrderPhisicalProduct from '@/components/molecules/ImageOrderPhisicalProduct'

interface OrderItem {
	id: string
	orderImages: {
		id: string
		image: {
			previewLink: string
		}
	}[]
	orderProducts: Array<{
		productId: number
		orderId: number
		imageId: number
		type: 'bought_image'
		imageUrl: string
		createdAt: string
		updatedAt: string
		image: {
			id: number
			ownerId: number
			eventId: number
			previewLink: string
			group: string
			takenAt: string
			code: string
			createdAt: string
			updatedAt: string
		}
		product: {
			id: number
			name: string
			slug: string
			price: string
			daysToDeliver: null
			size: string
			type: null
			subTypeId: number
			createdAt: string
			updatedAt: string
		}
	}>
	createdAt: string
	mercadoPagoPaymentId: string
	trackingLink: string | null
	value: number
	status: string
	type: string
}

export default function MyShoppingPage() {
	const [search, setSearch] = useState('')
	const [tabValue, setTabValue] = useState('delivered')
	const [listOrder, setListOrder] = useState<OrderResponse>()

	const { data: session } = useSession()

	const typedSession = session?.user.user.response.token

	const [loadingCopyByOrderId, setLoadingCopyByOrderId] = useState<Record<number, boolean>>({})

	const handleCopyPix = async (orderId: number) => {
		if (typedSession) {
      setLoadingCopyByOrderId(prev => ({ ...prev, [orderId]: true }))

			try {
				const response = await PaymentService.paymentStepTwoPeding({
					orderId: orderId,
					token: typedSession,
				})
				if ('clipboard' in navigator) {
					await navigator.clipboard.writeText(response.data.qrCode)
				} else {
					document.execCommand('copy', true, response.data.qrCode)
				}
				toast.success('Código pix copiado!', {
					position: 'bottom-right',
				})
			} catch (error) {
				if (error) {
					toast.error('Ocorreu um erro ao copiar o código pix!', {
						position: 'bottom-right',
					})
				}
			} finally {
        setLoadingCopyByOrderId(prev => ({ ...prev, [orderId]: false }))
      }
		}
	}

	useEffect(() => {
		if (!typedSession || !tabValue) return
		const commonParams = { token: typedSession, status: tabValue, search: '' }
		const params =
			search.length > 3 ? { ...commonParams, search } : commonParams

		async function listOrders() {
			try {
				const data = await orderService.orderList(params)
				setListOrder(data)
			} catch (error) {
				toast.error('Erro ao listar pedidos.', {
					position: 'bottom-right',
				})
			}
		}

		if (search === params.search) {
			listOrders()
		}
	}, [typedSession, tabValue, search])

	return (
		<>
			<S.StyledSection>
				<Container>
					<BannerPhisicalProducts />

					<S.Title small='true'>Minhas compras</S.Title>

					<S.ContainerSearch>
						<Tab selected={tabValue} setSelected={setTabValue} />
						<S.Search>
							<S.InputSearch
								onChange={(e) => setSearch(e.target.value)}
								placeholder='Buscar pedidos'
								name='search'
								width='18px'
								height='20px'
							/>
						</S.Search>
					</S.ContainerSearch>

					{listOrder &&
					listOrder.response &&
					listOrder?.response.data.length > 0 ? (
						listOrder.response.data.map((order: OrderItem, idx: number) => {
							const createdAt = order.createdAt
							const date = new Date(createdAt)
							const formattedDate = date.toLocaleDateString('pt-BR', {
								day: '2-digit',
								month: 'long',
								year: 'numeric',
							})
			      const isLoading = loadingCopyByOrderId[Number(order.id)] === true

							return order?.type === 'physical' ? (
								<S.WrapperInfos key={idx}>
									<S.CardHeader>
										<S.ContainerInfoOrder>
											<h2>{formattedDate}</h2>
											<h2>
												<span>Pedido: </span>
												{order.id}
											</h2>
										</S.ContainerInfoOrder>
										<h3>
											Valor da compra:{' '}
											<span>
												{order.value.toLocaleString('pt-BR', {
													style: 'currency',
													currency: 'BRL',
												})}
											</span>
										</h3>
									</S.CardHeader>

									<S.Divider />

									<S.CardItems>
										<S.CardItemsPhisical>
											{order.orderProducts.map((item) => (
												<ImageOrderPhisicalProduct
													key={item.createdAt}
													{...item}
												/>
											))}
										</S.CardItemsPhisical>

										<S.WrapperButtons>
											{order.status === 'awaiting_payment' ? (
												<Button
													green
                          disabled={isLoading}
													onClick={() => {
														handleCopyPix(Number(order.id))
													}}
												>
													{!isLoading ? 'Copiar código pix' : <S.Spinner /> }
												</Button>
											) : order.status === 'pending' ? (
												<Link
													href={`/pagamento/informacoes-fisico?orderId=${order.id}`}
												>
													<Button green>Finalizar compra</Button>
												</Link>
											) : order.status === 'cancelled' ? (
												<Link href={`/pagamento/pix?order=${order.id}`}>
													<Button green>Gerar nova chave pix</Button>
												</Link>
											) : null}
											<S.ContainerStatus>
												<Tags status={order.status} type={order.type} />
												{order.trackingLink && (
													<S.TrackingContainer>
														<p>Código para rastreio</p>
														<p>{order.trackingLink}</p>
													</S.TrackingContainer>
												)}
											</S.ContainerStatus>
										</S.WrapperButtons>
									</S.CardItems>
									<S.WrapperButtonsMobile>
										<S.Divider />
										{order.status === 'awaiting_payment' ? (
											<Button
												green
                        disabled={isLoading}
												onClick={() => {
													handleCopyPix(Number(order.id))
												}}
											>
												{!isLoading ? 'Copiar código pix' : <S.Spinner /> }
											</Button>
										) : order.status === 'pending' ? (
											<Link
												href={`/pagamento/informacoes-fisico?orderId=${order.id}`}
											>
												<Button green>Finalizar compra</Button>
											</Link>
										) : order.status === 'cancelled' ? (
											<Link href={`/pagamento/pix?order=${order.id}`}>
												<Button green>Gerar nova chave pix</Button>
											</Link>
										) : null}

										<Tags status={order.status} type={order.type} />
									</S.WrapperButtonsMobile>
								</S.WrapperInfos>
							) : (
								/*   Produto digial */
								<S.WrapperInfos key={idx}>
									<S.CardHeader>
										<div>
											<h2>{formattedDate}</h2>
										</div>
										<h3>
											Valor:{' '}
											<span>
												{order.value.toLocaleString('pt-BR', {
													style: 'currency',
													currency: 'BRL',
												})}
											</span>
										</h3>
									</S.CardHeader>

									<S.Divider />

									<S.CardItems>
										<S.InfoItemContainer>
											{order.orderImages.length ? (
												<S.ImageUnit
													alt='image'
													key={
														order.orderImages.length > 0
															? order.orderImages[0].id
															: ''
													}
													src={`${PREVIEW_URL}${
														order.orderImages.length > 0
															? order.orderImages[0].image.previewLink
															: ''
													}`}
												/>
											) : (
												<div style={{ width: '99px' }}></div>
											)}
											<S.WrapperDescription>
												<S.BoxTitleTag>
													<S.TextDescription>
														<span>
															{order.orderImages.length > 1
																? 'Combo de fotos'
																: 'Foto'}
														</span>
													</S.TextDescription>
												</S.BoxTitleTag>
												{order?.orderImages?.length > 0 && (
													<S.TextDescription>
														<span>Quantidade:</span> {order.orderImages.length}{' '}
														{order.orderImages.length > 1 ? 'fotos' : 'foto'}
													</S.TextDescription>
												)}
												<S.TextDescription>
													<span>Nº do pedido: {order.id}</span>
												</S.TextDescription>
											</S.WrapperDescription>
										</S.InfoItemContainer>

										<S.WrapperButtons>
											{order.status === 'pending' ||
											order.status === 'awaiting_payment' ? (
												<Button
													green
                          disabled={isLoading}
													onClick={() => {
														handleCopyPix(Number(order.id))
													}}
												>
                          {!isLoading ? 'Copiar código pix' : <S.Spinner /> }
												</Button>
											) : order.status === 'cancelled' ? (
												<Link href={`/pagamento/pix?order=${order.id}`}>
													<Button green>Gerar nova chave pix</Button>
												</Link>
											) : order.status === 'delivered' ? (
												<Link href={`/minhas-fotos/${order.id}`}>
													<Button green>Ver Fotos</Button>
												</Link>
											) : null}

											<S.ContainerStatus>
												<Tags status={order.status} />
											</S.ContainerStatus>
										</S.WrapperButtons>
									</S.CardItems>
									<S.WrapperButtonsMobile>
										<S.Divider />
										{order.status === 'pending' ||
										order.status === 'awaiting_payment' ? (
											<Button
												green
                        disabled={isLoading}
												onClick={() => {
													handleCopyPix(Number(order.id))
												}}
											>
												{!isLoading ? 'Copiar código pix' : <S.Spinner /> }
											</Button>
										) : order.status === 'cancelled' ? (
											<Link href={`/pagamento/pix?order=${order.id}`}>
												<Button green>Gerar nova chave pix</Button>
											</Link>
										) : order.status === 'delivered' ? (
											<Link href={`/minhas-fotos/${order.id}`}>
												<Button green>Ver Fotos</Button>
											</Link>
										) : null}

										<Tags status={order.status} />
									</S.WrapperButtonsMobile>
								</S.WrapperInfos>
							)
						})
					) : (
						<S.WrapperInfos>
							<S.WrapperEmpyt>
								<Icon name='cart-empty' width='226' height='188' />
								<div>
									<p>Nenhuma compra localizada.</p>
									<span>
										Assim que realizar suas compras, você poderá localizar e
										acompanhar o andamento delas aqui.
									</span>
								</div>
							</S.WrapperEmpyt>
						</S.WrapperInfos>
					)}
				</Container>
			</S.StyledSection>
		</>
	)
}
