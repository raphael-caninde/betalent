'use client'

import KeepBuyingCard from '@/components/molecules/KeepBuyingCard'
import * as S from './styles'
import { cartActions } from '@/store/ducks/cart'
import ProductsService from '@/services/productService'
import { useEffect, useState } from 'react'
import { LoadingAnimation } from '@/components/atoms'
import { ProdutType } from '@/models/product.model'
import { useSearchParams } from 'next/navigation'

export default function SuccessPayment() {
	const [loading, setLoading] = useState<boolean>(true)
	const [listProducts, setListProducts] = useState<Array<ProdutType>>([])

	const searchParams = useSearchParams()!

	const getAllProducts = async () => {
		const { response } = await ProductsService.getProductsSell()

		if (response) {
			setLoading(false)
			setListProducts(response)
		}
	}

	useEffect(() => {
		getAllProducts()
		cartActions.removeAll()
	}, [])

	if (loading) {
		return (
			<S.StyledSection>
				<LoadingAnimation />
			</S.StyledSection>
		)
	}

	return (
		<>
			<S.StyledSection>
				<S.WrapperInfos>
					<S.StatusInfoBox>
						<S.TitleGreen small='true'>Obrigado pela compra!</S.TitleGreen>
						<S.Text small='true'>
							Pagamento concluído! Suas fotos ficarão disponíveis em até 24
							horas, para baixar basta ir até a área “meus pedidos”, achar seu
							pedido e assim que disponíveis, clicar em “Ver fotos” e baixa-las.
						</S.Text>
						<S.TextMobile small='true'>
							Suas fotos ficarão disponíveis dentro de 24 horas. Você será
							notificado no seu email logo que prontas!
						</S.TextMobile>
					</S.StatusInfoBox>
				</S.WrapperInfos>

				<S.Container>
					<S.KeepBuyingContainer>
						<S.KeepBuying>
							<h6>Continue comprando</h6>
							<S.WrapperKeepBuyingCards>
								{listProducts.map(({ id, subTypeId, name, price, slug }) => (
									<KeepBuyingCard
										img={
											subTypeId === 3
												? '/images/PhisicalProducts/trophy-1.jpg'
												: '/images/PhisicalProducts/frame-1.jpg'
										}
										value={Number(price)}
										text={name}
										subTypeId={subTypeId}
										slug={slug}
										orderId={searchParams.get('orderId')}
										key={id}
									/>
								))}
							</S.WrapperKeepBuyingCards>
						</S.KeepBuying>
					</S.KeepBuyingContainer>
				</S.Container>
			</S.StyledSection>
		</>
	)
}
