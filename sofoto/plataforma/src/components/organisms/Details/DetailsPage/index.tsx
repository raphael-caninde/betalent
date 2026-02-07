'use client'

import { useEffect, useState } from 'react'
import { Button, Icon, LoadingAnimation, Typography } from '@/components/atoms'

import ImageService from '@/services/galleryService'
import { useParams, useRouter } from 'next/navigation'
import { GalleryModel } from '@/models'
import { PREVIEW_URL } from '@/constants/appConfig'
import { currencyConvert } from '@/helpers/currencyValue'
import { findIndexById } from '@/helpers/arrayImagesFind'
import CartService from '@/services/cartService'
import { useSession } from 'next-auth/react'

import * as S from './styles'
import { ModalErrorCart } from '@/components/atoms/ModalErrorCart'
import { InsertImageItemCartRequest } from '@/models/cart.model'
import toast from 'react-hot-toast'

type HandleBuyType = {
	imagesId: Array<number>
	eventId: number
	type: 'combo' | 'image'
	groupId: string | null
	next?: boolean
}

export default function DetailsPage() {
	const [showImage, setShowImage] = useState<GalleryModel.Data>()
	const [discountPercent, setDiscountPercent] = useState<number>(0)
	const [indexShowImg, setIndexShowImg] = useState<number>(0)
	const [openModalError, setOpenModalError] = useState<
		InsertImageItemCartRequest | undefined
	>(undefined)

	const { data: session } = useSession()

	const typedSession = session?.user.user.response.token
	const clientId = session?.user.user.id

	const params = useParams()
	const router = useRouter()

	const handlePrevImg = () => {
		if (showImage && showImage.comboImages.images) {
			if (indexShowImg > 0) {
				setIndexShowImg((prev) => {
					return prev - 1
				})
			}
		}
	}
	const handleNextImg = () => {
		if (showImage && showImage.comboImages.images) {
			if (indexShowImg < showImage.comboImages.images.length - 1) {
				setIndexShowImg((prev) => {
					return prev + 1
				})
			}
		}
	}

	const handleBuy = async ({
		imagesId,
		eventId,
		type,
		groupId,
		next = false,
	}: HandleBuyType) => {
		if (typedSession) {
			try {
				await CartService.insertCartImageItems({
					action: 'insert',
					itemType: 'image',
					teamSlug: params.slug as string,
					item: {
						eventImages: {
							eventId: eventId,
							imagesId: imagesId,
						},
						type: type,
						groupId: groupId,
					},
					clientId: clientId,
					token: typedSession,
				})
				if (next) {
					router.push('/carrinho')
				}
			} catch (e: any) {
				if (e.response.data.message !== 'Image already in cart') {
					setOpenModalError({
						action: 'insert',
						itemType: 'image',
						teamSlug: params.slug as string,
						item: {
							eventImages: {
								eventId: eventId,
								imagesId: imagesId,
							},
							type: type,
							groupId: groupId,
						},
						clientId: clientId,
						token: typedSession,
					})
				} else {

					toast.success('Item no carrinho!', {
						position: 'bottom-right',
					})
				}
			}
		} else {
			const currentPath = window.location.pathname;
			const encodedCallbackUrl = encodeURIComponent(currentPath);
			router.push(`/entrar?callbackUrl=${encodedCallbackUrl}`);
		}
}

	useEffect(() => {
		const getShowImage = async () => {
			await ImageService.getSingleImages(
				params.id as string,
				params.slug as string
			).then((response) => {
				setShowImage(response)
				if (response.comboImages?.images) {
					/* const valueCalc =
								(response.comboImages.totalComboValue -
									Number(
										checkIf30DaysPassed(response.image.takenAt)
											? prices.oldImagePrice
											: prices.imagePrice
									)) /
								(response.comboImages?.images.length - 1)
							setIndividualComboValue(valueCalc) */
					const index = findIndexById(
						response.comboImages?.images,
						response.image.id
					)
					setIndexShowImg(index ? index : 0)
					const valueFullCalc = Number(response.comboImages.totalComboValue)

					const valueTotal =
						(response.comboImages?.images.length) * response.imagePrice

					setDiscountPercent(
						Math.trunc(100 - (valueFullCalc / valueTotal) * 100)
					)
				}
			})
		}
		getShowImage()
	}, [params.id])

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
				<S.StyledContainer>
					<S.BoxImage>
						<S.ImageStyled
							src={
								showImage.comboImages.images
									? `${PREVIEW_URL}${showImage.comboImages.images[indexShowImg].previewLink}`
									: `${PREVIEW_URL}${showImage.image.previewLink}`
							}
							alt='image'
							width={896}
							height={536}
							rel='preload'
						/>

						{showImage.comboImages.images ? (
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
					<S.CardCart>
						<S.TextValue large='true'>
							{currencyConvert(showImage.imagePrice)}
						</S.TextValue>
						<S.Text small='true'>
							Sua foto estará disponível após o pagamento.
						</S.Text>
						<S.ButtonCart
							onClick={() => {
								handleBuy({
									imagesId: showImage.comboImages.images
										? [showImage.comboImages.images[indexShowImg].id]
										: [showImage.image.id],
									eventId: showImage.image.eventId,
									type: 'image',
									groupId: showImage.image.group,
								})
							}}
						>
							Quero essa foto
						</S.ButtonCart>
					</S.CardCart>
					<S.CardCartMobile>
						<S.CardPriceMobile>
							<S.Text small='true'>Preço unitário:</S.Text>
							<S.TextValue large='true'>
								{currencyConvert(showImage.imagePrice)}
							</S.TextValue>
						</S.CardPriceMobile>
						<S.ButtonCartMobile
							onClick={() => {
								handleBuy({
									imagesId: showImage.comboImages.images
										? [showImage.comboImages.images[indexShowImg].id]
										: [showImage.image.id],
									eventId: showImage.image.eventId,
									type: 'image',
									groupId: showImage.image.group,
								})
							}}
						>
							Quero essa
						</S.ButtonCartMobile>
					</S.CardCartMobile>
				</S.StyledContainer>

				<S.StyledContainerId
					style={{
						padding: showImage.comboImages.images
							? '32px 32px 0px'
							: '32px 32px 29px',
					}}
				>
					<S.IdContainer>
						<p>
							ID:{'  '}
							<span>
								{showImage.comboImages.images
									? showImage.comboImages.images[indexShowImg].id
									: showImage.image.id}
							</span>
						</p>
					</S.IdContainer>
				</S.StyledContainerId>

				{showImage && showImage.comboShow && showImage.comboImages.images ? (
					<>
						<S.ComboContainer>
							<S.WrapperCombo>
								<S.Subtitle small='true'>
									Combo com <span>desconto</span>
								</S.Subtitle>
								<S.TextCombo small='true'>Mais fotos suas</S.TextCombo>
								<S.GalleryCombo>
									{showImage &&
										showImage.comboImages.images &&
										showImage.comboImages.images.map((image, index) => (
											<S.ImageComboContainer key={image.id}>
												<S.ImageCombo
													src={`${PREVIEW_URL}${image.previewLink}`}
												/>
												{showImage &&
												showImage.comboImages &&
												showImage.comboImages.images &&
												index ===
													showImage.comboImages.images.length - 1 ? null : (
													<span>+</span>
												)}
											</S.ImageComboContainer>
										))}
								</S.GalleryCombo>
								<S.TextPublication small='true'>
									<Icon
										name='instagram-grey'
										width='19'
										height='19'
										style={{ minWidth: '19px' }}
									/>
									Quanto mais fotos você comprar, mais chances você tem de ter a
									sua foto publicada em nosso instagram!
								</S.TextPublication>
							</S.WrapperCombo>
							<S.CardCombo>
								<S.TextValueCombo small='true'>
									<span>{discountPercent}%</span> De desconto <br /> levando
									todas as fotos
								</S.TextValueCombo>
								<Button
									green
									onClick={() => {
										handleBuy({
											imagesId: showImage.comboImages.images
												? showImage.comboImages.images.map(({ id }) => id)
												: [showImage.image.id],
											eventId: showImage.image.eventId,
											type: 'combo',
											groupId: showImage.image.group,
											next: true,
										})
									}}
								>
									Quero todas
								</Button>
							</S.CardCombo>
						</S.ComboContainer>

						<S.CardComboMobile>
							<S.Text small='true'>Mais fotos suas</S.Text>
							<S.WrapperDiscountMobile>
								{showImage.comboImages && !!showImage.comboImages.images && (
									<S.ContainerImageComboMobile>
										{showImage.comboImages.images.map((img, index) => (
											<>
												<S.ImageComboUnit
													src={`${PREVIEW_URL}${img.previewLink}`}
												/>
												{showImage.comboImages.images &&
													index !== showImage.comboImages.images.length - 1 && (
														<S.ComboImageDivider />
													)}
											</>
										))}
									</S.ContainerImageComboMobile>
								)}
							</S.WrapperDiscountMobile>

							<S.WrapperTextMobile>
								<S.TextValueCombo small='true'>
									<span>{discountPercent}%</span> De desconto <br /> levando
									todas as fotos
								</S.TextValueCombo>

								<Button
									green
									style={{
										maxWidth: '148px',
										padding: '10px 16px',
									}}
									onClick={() => {
										handleBuy({
											imagesId: showImage.comboImages.images
												? showImage.comboImages.images.map(({ id }) => id)
												: [showImage.image.id],
											eventId: showImage.image.eventId,
											type: 'combo',
											groupId: showImage.image.group,
											next: true,
										})
									}}
								>
									Quero todas
								</Button>
							</S.WrapperTextMobile>
						</S.CardComboMobile>
					</>
				) : null}

				{showImage && showImage.comboImages.images ? (
					<S.BuyContainer>
						<S.Divider />
						<Typography.Body
							size='18px'
							weight='500'
							height='24px'
							color='#262120'
							style={{ marginRight: '16px' }}
						>
							Compre também separadamente
						</Typography.Body>

						{/* <S.TextBuyContainer small='true'>
							Na compra de mais de uma foto a primeira foto sai por{' '}
							{currencyConvert(
								checkIf30DaysPassed(showImage.image.takenAt)
									? prices.oldImagePrice
									: prices.imagePrice
							)}{' '}
							e o restante sai por{' '}
							<span>{currencyConvert(showImage.packImageIndividualValue)}</span>
						</S.TextBuyContainer> */}

						<S.WrapperUnits>
							{showImage &&
								showImage.comboImages.images &&
								showImage.comboImages.images.map((image) => (
									<S.BoxUnit key={image.id}>
										<S.ImageUnit src={`${PREVIEW_URL}${image.previewLink}`} />
										{/* <S.TextCombo small='true'>
											{currencyConvert(showImage.packImageIndividualValue)}
										</S.TextCombo> */}
										<S.ButtonAddUnit
											onClick={() => {
												handleBuy({
													imagesId: [image.id],
													eventId: image.eventId,
													type: 'image',
													groupId: image.group,
													next: false,
												})
											}}
										>
											Adicionar ao carrinho
										</S.ButtonAddUnit>
									</S.BoxUnit>
								))}
						</S.WrapperUnits>
					</S.BuyContainer>
				) : null}

				<ModalErrorCart open={openModalError} setIsOpen={setOpenModalError} />
			</S.StyledSection>
		</>
	)
}
