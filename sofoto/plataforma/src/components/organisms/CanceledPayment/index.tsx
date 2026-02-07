import { Container } from '@/components/atoms'

import Link from 'next/link'

import * as S from './styles'

export default function CanceledPayment() {
	return (
		<>
			<S.StyledSection>
				<Container>
					<S.Title small='true'>Compra cancelada</S.Title>
					<S.WrapperInfos>
						<S.StatusInfoBox>
							<S.TitleGreen small='true'>
								Tempo para pagamento do PIX expirado!
							</S.TitleGreen>
							<S.Divider />
							<S.Text small='true'>
								Seu tempo para realizar o pagamento do pedido expirou :( .
								Clique no botão abaixo e volte para o carrinho, finalize e
								realize o pagamento.
							</S.Text>
							<S.TextMobile small='true'>
								Seu tempo para realizar o pagamento do pedido expirou :( .
								Clique no botão abaixo e volte para o carrinho, finalize e
								realize o pagamento.
							</S.TextMobile>
							<Link href='/carrinho'>
								<S.ButtonDetails>Voltar ao carrinho</S.ButtonDetails>
							</Link>
						</S.StatusInfoBox>
					</S.WrapperInfos>
				</Container>
			</S.StyledSection>
		</>
	)
}
