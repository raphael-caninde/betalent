'use client'

import { useEffect, useState } from 'react'
import {
	BannerSquarePhisicalProducts,
	Container,
	Icon,
	LoadingAnimation,
} from '@/components/atoms'

import * as S from './styles'

import { useSession } from 'next-auth/react'
import orderService from '@/services/orderService'
import { toast } from 'react-hot-toast'
import { useParams, useRouter } from 'next/navigation'
import ImageService from '@/services/imageService'

type OrderDetails = {
	id: 2
	clientId: 2
	value: 23
	status: 'pending'
	type: null
	paidAt: '2023-06-07T21:48:10.000-03:00'
	paymentMethod: 'pix'
	mercadoPagoPaymentId: '1315579777'
	qrCode: null
	createdAt: '2023-06-07T21:48:10.000-03:00'
	updatedAt: '2023-06-07T21:48:13.000-03:00'
	orderImages: []
}

export default function MyPhotosPage() {
	const [showImage, setShowImage] = useState<boolean>(false)
	const [listOrder, setListOrder] = useState<OrderDetails>()
	const [listImages, setListImages] = useState<
		Array<{ treatedLink: string; imageId: number }>
	>([])
	const [indexShowImg, setIndexShowImg] = useState<number>(0)
	const { id: orderId } = useParams()

	const { data: session } = useSession()
	const typedSession = session?.user.user.response.token

	const router = useRouter()
	const params = useParams()

	const handlePrevImg = () => {
		if (listImages) {
			if (indexShowImg > 0) {
				setIndexShowImg((prev) => {
					return prev - 1
				})
			} else {
				setIndexShowImg(listImages.length - 1)
			}
		}
	}

	const handleNextImg = () => {
		if (listImages) {
			if (indexShowImg < listImages.length - 1) {
				setIndexShowImg((prev) => {
					return prev + 1
				})
			} else {
				setIndexShowImg(0)
			}
		}
	}

	const downloadImage = async (imageId: number) => {
		if (document) {
			try {
				const resp = await ImageService.donwloadImage(imageId, typedSession)
				const xhr = new XMLHttpRequest()

				xhr.open('GET', resp.response)
				xhr.responseType = 'blob'
				xhr.onload = () => {
					if (xhr.status === 200) {
						const blob = xhr.response
						const imageUrl = URL.createObjectURL(blob)

						const link = document.createElement('a')

						link.href = imageUrl
						link.download = `${imageId}.jpg`

						document.body.appendChild(link)
						link.click()

						document.body.removeChild(link)
						URL.revokeObjectURL(imageUrl)
					}
				}
				xhr.send()
			} catch (error) {
				toast.error('Ocorreu um erro baixar imagem!', {
					position: 'bottom-right',
				})
			}
		}
	}

	useEffect(() => {
		async function handleGetOrderDetails() {
			try {
				if (typedSession && orderId) {
					const order = await orderService.getOrderDetails(
						Number(orderId),
						typedSession
					)
					if (order && order.response && order.response.status) {
						setListOrder(order.response)
						setShowImage(true)

						const treatedLinks = order.response?.orderImages?.map(
							(item: { treatedLink: string; imageId: number }) => {
								return { treatedLink: item.treatedLink, imageId: item.imageId }
							}
						)

						setListImages(treatedLinks)
					}
				}
			} catch (error) {
				toast.error('Erro ao carregar dados da compra.', {
					position: 'bottom-right',
				})
			}
		}

		handleGetOrderDetails()
	}, [typedSession])

	if (!showImage) {
		return (
			<S.StyledSection>
				<LoadingAnimation />
			</S.StyledSection>
		)
	}

	return (
		<>
			<S.StyledSection>
				<Container>
					<S.LinkReturn
						onClick={() => {
							router.back()
						}}
					>
						<S.ArrowLeft name='chevron-down' width={20} height={20} />
						Voltar
					</S.LinkReturn>
					<S.ContainePhoto>
						<S.InfoPhoto>
							{listOrder?.createdAt && (
								<S.DatePhoto>
									<strong>Fotos do dia:</strong>{' '}
									{new Date(listOrder.createdAt)?.toLocaleDateString('pt-BR', {
										day: '2-digit',
										month: 'long',
										year: 'numeric',
									})}
								</S.DatePhoto>
							)}

							{listOrder?.id && (
								<S.OrderPhoto>
									<strong>Nº do pedido:</strong> {listOrder?.id}
								</S.OrderPhoto>
							)}
						</S.InfoPhoto>

						<S.Grid>
							<div>
								<S.BoxImage>
									{listImages.map((item, index) => (
										<S.ImageStyled
											style={{
												display: indexShowImg === index ? 'block' : 'none',
											}}
											crossOrigin='anonymous'
											id={`image-${item.treatedLink}`}
											src={item.treatedLink}
											alt='image'
											width={671}
											height={439}
											rel='preload'
											loading='eager'
										/>
									))}

									<S.ButtonWrapper>
										{listImages && listImages.length > 1 && (
											<S.PrevButton onClick={handlePrevImg}>
												<Icon name='chevron-up2' width={32} height={32} />
											</S.PrevButton>
										)}
										{listImages && listImages.length > 1 && (
											<S.NextButton onClick={handleNextImg}>
												<Icon name='chevron-up2' width={32} height={32} />
											</S.NextButton>
										)}

										<S.ButtonDownloadMobile
											onClick={() => {
												downloadImage(listImages[indexShowImg].imageId)
											}}
										>
											Baixar
											<Icon name='arrow-download' width={18} height={18} />
										</S.ButtonDownloadMobile>
									</S.ButtonWrapper>
								</S.BoxImage>

								{listImages.length > 1 && (
									<S.ImageList>
										{listImages.map((src, index) => (
											<img
												crossOrigin='anonymous'
												src={src.treatedLink}
												key={index}
												alt={index.toString()}
												width={118}
												height={112}
												onClick={() => {
													setIndexShowImg(index)
												}}
											/>
										))}
									</S.ImageList>
								)}
							</div>

							<S.BannerContainer>
								<BannerSquarePhisicalProducts
									orderId={(params.id as string) || ''}
								/>

								<S.ButtonDownload
									onClick={() => {
										downloadImage(listImages[indexShowImg].imageId)
									}}
								>
									Baixar foto
								</S.ButtonDownload>
							</S.BannerContainer>
						</S.Grid>
					</S.ContainePhoto>
				</Container>
			</S.StyledSection>
		</>
	)
}
