'use client'

import { Button, Container, LoadingAnimation } from '@/components/atoms'

import { useEffect, useState } from 'react'
import { PREVIEW_URL } from '@/constants/appConfig'
import { currencyConvert } from '@/helpers/currencyValue'
import EmptyCartComponent from '@/components/atoms/EmptyCart'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import CartService from '@/services/cartService'
import OrderSummary from '@/components/molecules/OrderSummary'

import * as S from './styles'
import { ImageProductProp } from '@/models/cart.model'
import PaymentService from '@/services/paymentServices'
import { CheckedIcon } from '../../../atoms/Icon/checked-icon'

export default function CartPage() {
	const [loading, setLoading] = useState<boolean>(true)
	const [list, setList] = useState<Array<ImageProductProp>>([])

	const router = useRouter()
	const { data: session } = useSession()

	const typedSession = session?.user.user.response.token
	const clientId = session?.user.user.id

	const originalTotalValue = list.reduce((accumulator, image) => {
		const price = image.originalValue ?? image.value
		return accumulator + price
	}, 0)

	const totalValue = list.reduce((accumulator, image) => {
		const price = image.value ?? image.value

		return accumulator + price
	}, 0)

	const handleDeleteImage = async (id: string) => {
		try {
			await CartService.deleteCartItems({
				action: 'delete',
				clientId: clientId,
				itemType: 'image',
				token: typedSession,
				item: { id },
			})

			getItemsCart()
		} catch (error) {}
	}

	const handleCloseOrder = async () => {
		if (typedSession) {
			try {
				const response = await PaymentService.paymentStepOne({
					token: typedSession,
				})

				if (response.data.orderId) {
					router.push(`/pagamento/informacoes?orderId=${response.data.orderId}`)
				}
			} catch {}
		}
	}

	async function getItemsCart() {
		try {
			if (typedSession) {
				const { response } = await CartService.getCartItems(
					clientId,
					typedSession
				)
				setList(response.items.image || [])

				setLoading(false)
			}
		} catch {
			setList([])
			setLoading(false)
		}
	}

	useEffect(() => {
		getItemsCart()
	}, [typedSession])

	if (loading) {
		return (
			<S.StyledSection>
				<Container>
					<S.Title small='true'>Carrinho de compras</S.Title>
				</Container>
				<LoadingAnimation />
			</S.StyledSection>
		)
	}

	if (list.length <= 0) {
		return (
			<S.StyledSection>
				<Container>
					<S.Title small='true'>Carrinho de compras</S.Title>
				</Container>
				<EmptyCartComponent />
			</S.StyledSection>
		)
	}

	return (
		<S.StyledSection>
			<Container>
				<S.Title small='true'>Carrinho de compras</S.Title>
			</Container>

			<S.StyledContainer>
				<div>
					<S.WrapperItems>
						<S.TitleItens medium='true'>Itens</S.TitleItens>
						<S.DividerMobile />
						<S.Divider />
						{list.map((item, index) => (
							<div key={item.id}>
								<S.CardItems>
									<S.ImageUnit
										alt='image'
										src={`${PREVIEW_URL}${item.preview}`}
										width={148}
										height={144}
									/>

									<S.WrapperDescription>
										{item.type === 'combo' ? (
											<S.TextDescription>
												Combo <span> com desconto</span>
											</S.TextDescription>
										) : (
											<S.TextDescription>Foto</S.TextDescription>
										)}

										<S.IdDescription>
											<span>ID:</span> {item.eventImages.imagesId[0]}
										</S.IdDescription>

										{item.type === 'combo' && (
											<S.TextDescription>
												Quantidade: {item.eventImages.imagesId.length}{' '}
												{item.eventImages.imagesId.length > 1
													? 'fotos'
													: 'foto'}
											</S.TextDescription>
										)}
									</S.WrapperDescription>

									<S.WrapperPrice>
										<S.ButtonDeleteItem
											onClick={() => {
												handleDeleteImage(item.id)
											}}
										>
											Excluir
										</S.ButtonDeleteItem>
										{item.value === item.originalValue ||
										!item.originalValue ? (
											<S.PriceText>
												{item.originalValue
													? currencyConvert(item.originalValue)
													: currencyConvert(item.value)}
											</S.PriceText>
										) : (
											<div>
												<S.DiscountText>
													<CheckedIcon />
													DESCONTO NO TOTAL
												</S.DiscountText>
												<S.PriceTextNull style={{textDecoration:'none'}}>
													{currencyConvert(item.originalValue)}
												</S.PriceTextNull>
											</div>
										)}
									</S.WrapperPrice>
								</S.CardItems>
								<S.DividerMobile />
								{list.length - 1 > index && <S.Divider />}
								<S.WrapperPriceMobile>
									<S.ButtonDeleteItem
										onClick={() => {
											handleDeleteImage(item.id)
										}}
									>
										Excluir
									</S.ButtonDeleteItem>

									{item.value === item.originalValue ||
									!item.originalValue ? (
										<S.PriceText>
											{item.originalValue
												? currencyConvert(item.originalValue)
												: currencyConvert(item.value)}
										</S.PriceText>
									) : (
										<>
											<div>
												<S.DiscountText>
													<CheckedIcon />
													DESCONTO NO TOTAL
												</S.DiscountText>
												<S.PriceTextNull>
													{currencyConvert(item.originalValue)}
												</S.PriceTextNull>
											</div>
										</>
									)}
								</S.WrapperPriceMobile>
							</div>
						))}
					</S.WrapperItems>
					<S.DisclaimerBox>
						<S.TitleDisclaimer small='true'>
							<S.AlertIcon name='alert-disclaimer' width='20' height='20' />
							Informação importante
						</S.TitleDisclaimer>
						<S.Divider />
						<S.DividerMobile />
						<S.DescriptionDisclaimer>
							Após o pagamento, suas fotos ficarão disponíveis em até 24 horas.
							Para baixar basta ir até a área “meus pedidos”, achar seu pedido e
							assim que disponíveis, clicar em “Ver fotos” e baixa-las.
						</S.DescriptionDisclaimer>
					</S.DisclaimerBox>
				</div>
				<S.PaymentWrapper>
					<S.PaymentBox>
						<S.PaymentTitle>Resumo do pedido</S.PaymentTitle>
						<S.Divider />
						<S.DividerMobile />
						{originalTotalValue === totalValue ? (
							<S.PaymentDiscontBox>
								<S.PaymentSubTitle>Subtotal</S.PaymentSubTitle>
								<S.PriceBox>
									<span>{currencyConvert(totalValue)}</span>
								</S.PriceBox>
							</S.PaymentDiscontBox>
						) : (
							<>
								<S.PaymentSubTitle>Subtotal </S.PaymentSubTitle>
								<S.PaymentDiscontBox>
									<S.DiscountText>
										<CheckedIcon />
										TOTAL COM DESCONTO
									</S.DiscountText>
									<OrderSummary
										oldPrice={originalTotalValue}
										newPrice={totalValue}
									/>
								</S.PaymentDiscontBox>
							</>
						)}
					</S.PaymentBox>

					<Button green onClick={handleCloseOrder}>
						Fechar pedido
					</Button>

					<S.ButtonOutline
						onClick={() => {
							router.back()
						}}
					>
						Adicionar mais fotos
					</S.ButtonOutline>
				</S.PaymentWrapper>
			</S.StyledContainer>
		</S.StyledSection>
	)
}
