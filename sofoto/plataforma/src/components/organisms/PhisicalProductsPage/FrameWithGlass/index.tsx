'use client'

import { useEffect, useState } from 'react'

import {
	Button,
	Icon,
	LoadingAnimation,
	ModalImage,
	Container,
	ModalUpload,
} from '@/components/atoms'
import { useRouter, useSearchParams } from 'next/navigation'

import * as S from '../styles'

import { infoList } from './infoList'
import { ProductSizesProps, ShowProdutType } from '@/models/product.model'
import CartService from '@/services/cartService'
import { PREVIEW_URL } from '@/constants/appConfig'
import ProductsService from '@/services/productService'
import { useSession } from 'next-auth/react'

export default function FrameWithGlass() {
	const [indexShowImg, setIndexShowImg] = useState<number>(0)
	const [selectedImage, setSelectedImage] = useState<string>()
	const [openImageProduct, setOpenImageProduct] = useState<boolean>(false)
	const [openImageClient, setOpenImageClient] = useState<boolean>(false)
	const [openDropzone, setOpenDropzone] = useState<boolean>(false)
	const [frameSize, setFrameSize] = useState<ProductSizesProps>()
	const [showInfo, setShowInfo] = useState<ShowProdutType>()

	const router = useRouter()

	const searchParams = useSearchParams()!

	const { data: session } = useSession()

	const typedSession = session?.user.user.response.token
	const clientId = session?.user.user.id

	const listImg = [
		'/images/PhisicalProducts/frame-1.jpg',
		'/images/PhisicalProducts/frame-2.jpg',
		'/images/PhisicalProducts/frame-3.jpg',
		'/images/PhisicalProducts/frame-4.jpg',
		'/images/PhisicalProducts/frame-5.jpg',
		'/images/PhisicalProducts/frame-6.jpg',
	]

	const handlePrevImg = () => {
		if (listImg) {
			if (indexShowImg > 0) {
				setIndexShowImg((prev) => {
					return prev - 1
				})
			} else {
				setIndexShowImg(listImg.length - 1)
			}
		}
	}
	const handleNextImg = () => {
		if (listImg) {
			if (indexShowImg < listImg.length - 1) {
				setIndexShowImg((prev) => {
					return prev + 1
				})
			} else {
				setIndexShowImg(0)
			}
		}
	}

	const handleBuy = async () => {
		try {
			await CartService.insertCartItems({
				action: 'insert',
				itemType: 'physical',
				item: {
					productId: frameSize?.id,
					productImageId:
						showInfo?.orderImages.find(
							({ preview }) => selectedImage === `${PREVIEW_URL}${preview}`
						)?.imageId || '',
				},
				clientId: clientId,
				token: typedSession,
			})
			router.push('/carrinho-fisico')
		} catch {}
	}

	useEffect(() => {
		const slug = searchParams.get('slug')
		const orderId = searchParams.get('orderId')

		const getInfo = async () => {
			if (slug) {
				const { response } = await ProductsService.showProduct(
					slug,
					orderId || '',
					clientId
				)
				setShowInfo(response)
				setFrameSize(response.productSizes[0])
			}
		}

		getInfo()
	}, [clientId])

	if (!showInfo) {
		return (
			<S.StyledSection>
				<Container>
					<LoadingAnimation />
				</Container>
			</S.StyledSection>
		)
	}

	return (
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
			</Container>

			<S.StyledContainer>
				<S.StyledSectionImage>
					<div>
						<S.BoxImage>
							{/* <S.ButtonMagnifier
								onClick={() => {
									setOpenImageProduct(true)
								}}
							>
								<Icon name='magnifier-24' width='24' height='24' />
							</S.ButtonMagnifier> */}
							<S.ImageStyled
								src={listImg[indexShowImg]}
								alt='image'
								width={671}
								height={439}
								rel='preload'
							/>

							{listImg ? (
								<S.ButtonWrapper>
									<S.PrevButton onClick={handlePrevImg}>
										<Icon name='chevron-up2' width={32} height={32} />
									</S.PrevButton>
									<S.NextButton onClick={handleNextImg}>
										<Icon name='chevron-up2' width={32} height={32} />
									</S.NextButton>
								</S.ButtonWrapper>
							) : null}
						</S.BoxImage>

						<S.ImageList>
							{listImg.map((src, index) => (
								<img
									src={src}
									key={index}
									width={118}
									height={112}
									onClick={() => {
										setIndexShowImg(index)
									}}
								/>
							))}
						</S.ImageList>

						<S.TextListImage>
							Fotos ilustrativas de serviços reais já realizados. Resultado
							varia a cada foto.
						</S.TextListImage>
					</div>

					<S.ContainerInfo>
						<S.TitleInfo>{showInfo?.product.name}</S.TitleInfo>
						{frameSize?.price && (
							<S.ValueInfoFrame>
								R${' '}
								<span>
									{Number(frameSize?.price).toLocaleString('pt-br', {
										minimumFractionDigits: 2,
									})}
								</span>
							</S.ValueInfoFrame>
						)}

						<div>
							<S.DescInfo>Escolha o tamanho do seu quadro</S.DescInfo>

							<S.ContainerFrameSizeItem>
								{showInfo.productSizes.map((item) => (
									<S.FrameSizeItem
										key={item.id}
										onClick={() => {
											setFrameSize(item)
										}}
										selected={frameSize?.id === item.id}
										isUndefined={
											!!frameSize?.id && !(frameSize?.id === item.id)
										}
									>
										{item.size} cm
									</S.FrameSizeItem>
								))}
							</S.ContainerFrameSizeItem>

							<S.DescInfo>Escolha sua foto ou adicione sua foto</S.DescInfo>

							<S.ContainerPackageList>
								<S.PackageList>
									{showInfo?.orderImages.map(({ imageId, preview }) => (
										<S.ImageClient
											src={`${PREVIEW_URL}${preview}`}
											key={imageId}
											onClick={() => {
												setSelectedImage(`${PREVIEW_URL}${preview}`)
											}}
											selected={selectedImage === `${PREVIEW_URL}${preview}`}
											isUndefined={
												!!selectedImage &&
												!(selectedImage === `${PREVIEW_URL}${preview}`)
											}
										/>
									))}

									{showInfo?.orderImages.length > 0 && (
										<S.ContainerMagnifier>
											<p>Clique na lupa para ampliar</p>
											<button
												onClick={() => {
													setOpenImageClient(true)
												}}
											>
												<Icon name='magnifier' width={14} height={14} />
											</button>
										</S.ContainerMagnifier>
									)}
								</S.PackageList>
								<S.ButtonSendImage
									onClick={() => {
										setOpenDropzone(true)
									}}
								>
									<Icon name='upload' width={18} height={18} /> Anexar foto
								</S.ButtonSendImage>
							</S.ContainerPackageList>
						</div>

						<Button green disabled={!selectedImage} onClick={handleBuy}>
							Comprar
						</Button>
					</S.ContainerInfo>
				</S.StyledSectionImage>

				<S.Divider />
				<S.TextDesc>Informações do produto</S.TextDesc>
				<S.Divider />

				<S.ListDesc>
					{infoList.map(({ desc, title }) => (
						<li key={title}>
							<h5>{title}</h5>
							<p>{desc}</p>
						</li>
					))}
				</S.ListDesc>

				<S.ListDescMobile>
					{infoList.map(({ desc, title }) => (
						<li key={title}>
							<h5>
								<strong>{title}:</strong> {desc}
							</h5>
						</li>
					))}
				</S.ListDescMobile>
			</S.StyledContainer>

			<ModalImage
				open={openImageProduct}
				setIsOpen={setOpenImageProduct}
				listClientImages={listImg}
				selectedImage={listImg[indexShowImg]}
			/>
			<ModalImage
				open={openImageClient}
				setIsOpen={setOpenImageClient}
				listClientImages={showInfo.orderImages.map(
					({ preview }) => `${PREVIEW_URL}${preview}`
				)}
				selectedImage={selectedImage}
			/>

			<ModalUpload
				open={openDropzone}
				setIsOpen={setOpenDropzone}
				productId={frameSize?.id || 0}
			/>
		</S.StyledSection>
	)
}
