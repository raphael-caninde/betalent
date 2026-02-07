'use client'

import { useEffect, useState } from 'react'

import { Button, Container, LoadingAnimation } from '@/components/atoms'
import { currencyConvert } from '@/helpers/currencyValue'
import { useRouter } from 'next/navigation'

import * as S from './styles'

import { calculateNextBusinessDay } from '@/helpers/dateAfter'
import dayjs from 'dayjs'
import 'dayjs/locale/pt-br'
import CheckboxComponent from '@/components/atoms/Checkbox'
import CartService from '@/services/cartService'
import { useSession } from 'next-auth/react'
import { PhysicalProductProp } from '@/models/cart.model'
import PaymentService from '@/services/paymentServices'
import EmptyCartComponent from '@/components/atoms/EmptyCart'
import ImageCartPhisicalProduct from '@/components/molecules/ImageCartPhisicalProduct'

dayjs.locale('pt-br')

export default function CartPhisicalPage() {
	const [check, setCheck] = useState<boolean>(false)
	const [error, setError] = useState<boolean>(false)
	const [loading, setLoading] = useState<boolean>(true)
	const [list, setList] = useState<Array<PhysicalProductProp>>([])

	const { data: session } = useSession()

	const typedSession = session?.user.user.response.token
	const clientId = session?.user.user.id

	const router = useRouter()

	const totalValue = list.reduce((accumulator, produto) => {
		const price = parseFloat(produto.product.price)
		return accumulator + price
	}, 0)

	const formatDeliveryMessage = (
		deliveryDate: dayjs.Dayjs,
		deliveryWindow: number
	) => {
		const startDate = calculateNextBusinessDay(deliveryDate, 10).format('DD')
		const endDate = calculateNextBusinessDay(
			deliveryDate,
			10 + deliveryWindow
		).format('DD')
		const month = calculateNextBusinessDay(
			deliveryDate,
			10 + deliveryWindow
		).format('MMMM')

		return `Sua entrega acontecerá entre os dias ${startDate} à ${endDate} de ${month}.`
	}

	const handleDeleteImage = async (id: string) => {
		try {
			await CartService.deleteCartItems({
				action: 'delete',
				clientId: clientId,
				itemType: 'physical',
				token: typedSession,
				item: { id },
			})

			getItemsCart()
		} catch (error) {}
	}

	const handleCloseOrder = async () => {
		if (check && typedSession) {
			try {
				const response = await PaymentService.physicalPaymentStepOne(
					typedSession
				)
				setError(false)
				if (response.data.orderId) {
					router.push(
						`/pagamento/informacoes-fisico?orderId=${response.data.orderId}`
					)
				}
			} catch {}
		} else {
			setError(true)
		}
	}

	async function getItemsCart() {
		try {
			if (typedSession) {
				const { response } = await CartService.getCartItems(
					clientId,
					typedSession
				)
				setList(response.items.physical)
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
				<div style={{ width: '100%' }}>
					<S.MobileButton green onClick={handleCloseOrder}>
						Fechar pedido
					</S.MobileButton>

					<S.WrapperItems>
						<S.TitleItens medium='true'>Itens</S.TitleItens>
						<S.DividerMobile />
						<S.Divider />
						{list.map((item, index) => (
							<div key={item.id}>
								<S.CardItems>
									<S.ImageUnit
										alt='image'
										src={
											item.product.subTypeId === 3
												? '/images/PhisicalProducts/trophy-1.jpg'
												: '/images/PhisicalProducts/frame-1.jpg'
										}
										width={148}
										height={144}
									/>

									<S.WrapperDescription>
										{item.product.subTypeId === 3 ? (
											<S.TextDescription>
												Troféu personalizado
											</S.TextDescription>
										) : (
											<S.TextDescription>
												Quadro personalizado
											</S.TextDescription>
										)}

										<ImageCartPhisicalProduct {...item} />
									</S.WrapperDescription>

									<S.WrapperPrice>
										<S.ButtonDeleteItem
											onClick={() => {
												handleDeleteImage(item.id)
											}}
										>
											Excluir
										</S.ButtonDeleteItem>
										<S.PriceText>
											{currencyConvert(item.product.price)}
										</S.PriceText>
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
									<S.PriceText>
										{currencyConvert(item.product.price)}
									</S.PriceText>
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
							{formatDeliveryMessage(dayjs(), 5)}
						</S.DescriptionDisclaimer>
					</S.DisclaimerBox>
				</div>
				<S.PaymentWrapper>
					<S.PaymentBox>
						<S.PaymentTitle>Resumo do pedido</S.PaymentTitle>
						<S.Divider />
						<S.DividerMobile />
						<S.PriceBox>
							<p>Subtotal</p> <span>{currencyConvert(totalValue)}</span>
						</S.PriceBox>
					</S.PaymentBox>

					<S.CheckboxContainer>
						<CheckboxComponent
							label='Estou de acordo que para os serviços personalizados que
              são feitos sob encomenda não é possível alterar a imagem 
              escolhida após o fechamento do pedido.'
							onCheck={setCheck}
							checked={check}
							error={error}
						/>
					</S.CheckboxContainer>

					<Button green onClick={handleCloseOrder}>
						Fechar pedido
					</Button>
				</S.PaymentWrapper>
			</S.StyledContainer>
		</S.StyledSection>
	)
}
