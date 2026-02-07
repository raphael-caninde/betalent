'use client'

import { Container } from '@/components/atoms'
import { useQRCode } from 'next-qrcode'
import io from 'socket.io-client'

import * as S from './styles'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import PaymentService from '@/services/paymentServices'
import { toast } from 'react-hot-toast'
import { PaymentStepTwoResponse } from '@/models/payment.model'
import { useRouter, useSearchParams } from 'next/navigation'
import orderService from '@/services/orderService'
import { currencyConvert } from '@/helpers/currencyValue'
import { OrderSocket } from '@/models/order.model'

const pix = '/images/Pix/pix-logo.png'

export default function PixPage() {
	const { data: session } = useSession()
	const [pixResponse, setPixResponse] = useState<PaymentStepTwoResponse>()

	const { Canvas } = useQRCode()

	const router = useRouter()
	const searchParams = useSearchParams()

	const orderId = searchParams.get('orderId')

	const typedSession = session?.user.user.response.token

	const handleCopy = async () => {
		if (pixResponse && pixResponse.data.qrCode) {
			try {
				if ('clipboard' in navigator) {
					await navigator.clipboard.writeText(pixResponse.data.qrCode)
				} else {
					document.execCommand('copy', true, pixResponse.data.qrCode)
				}
				toast.success('O código pix foi copiado com sucesso.', {
					position: 'bottom-right',
				})
			} catch (error) {
				if (error) {
					toast.error('Ocorreu um erro ao copiar o código pix!', {
						position: 'bottom-right',
					})
				}
			}
		}
	}

	useEffect(() => {
		if (process.env.NEXT_PUBLIC_API_BASE_URL) {
			const socket = io(
				`${process.env.NEXT_PUBLIC_API_BASE_URL.replace('/v2', '')}`
			)

			socket.connect()
			socket.on('payment received images', (order: OrderSocket) => {
				if (orderId && order.orderId === Number(orderId)) {
					router.push(`/pagamento/sucesso?orderId=${orderId}`)
				}
			})

			return () => {
				socket.disconnect()
			}
		}
	}, [])

	useEffect(() => {
		async function handlePaymentStepTwo() {
			try {
				if (typedSession && orderId) {
					const order = await orderService.getOrder(
						Number(orderId),
						typedSession
					)
					if (order && order.response && order.response.status) {
						if (order.response.status === 'paid') {
							router.push(`/pagamento/sucesso?orderId=${orderId}`)
						} else if (order.response.status === 'cancelled') {
							router.push('/pagamento/cancelado')
						} else if (order.response.status === 'pending') {
							const response = await PaymentService.paymentStepTwoPeding({
								orderId: Number(orderId),
								token: typedSession,
							})
							setPixResponse(response)
						} else if (
							order.response.status !== 'refunded' &&
							order.response.status !== 'paid' &&
							order.response.status !== 'success'
						) {
							const response = await PaymentService.paymentStepTwo({
								orderId: Number(orderId),
								paymentMethod: 'pix',
								token: typedSession,
							})
							setPixResponse(response)
						}
					}
				}
			} catch (error) {
				toast.error('Erro ao carregar dados da compra.', {
					position: 'bottom-right',
				})
			}
		}

		handlePaymentStepTwo()
	}, [typedSession])

	function formatDate(dateString: string): string {
		const date = new Date(dateString)

		const day = date.getDate().toString().padStart(2, '0')
		const month = (date.getMonth() + 1).toString().padStart(2, '0')
		const year = date.getFullYear()

		return `${day}/${month}/${year}`
	}

	return (
		<>
			<S.StyledSection>
				<Container>
					<S.Title small='true'>Pagamento</S.Title>
					<S.WrapperInfos>
						<S.StatusInfoBox>
							<div>
								<p>Status do pedido:</p>
								<span>Aguardando o pagamento</span>
							</div>
							<div>
								<p>O código expira em:</p>
								<span>24h</span>
							</div>
						</S.StatusInfoBox>
						<S.Divider />
						<S.InfoPixBox>
							<div>
								<span>Método de pagamento:</span>
								<img
									src={pix}
									width={126}
									height={45}
									alt='logotipo do modelo de PIX'
								/>
							</div>
							{pixResponse && (
								<div>
									<p>
										Valor do pedido:{' '}
										{currencyConvert(pixResponse?.data.orderValue)}
									</p>
									<p>
										Código gerado: {formatDate(pixResponse?.data.orderDate)}
									</p>
								</div>
							)}
						</S.InfoPixBox>
						<S.PixWrapper>
							<S.PixBox>
								{pixResponse && (
									<Canvas
										text={pixResponse?.data.qrCode}
										options={{
											level: 'M',
											margin: 2,
											scale: 4,

											width: 296,
											color: {
												dark: '#131313',
												light: '#FFF',
											},
										}}
									/>
								)}
							</S.PixBox>
							<S.DividerPix />
							<S.DividerVertical />
							<S.PixCodeBox>
								<S.ButtonMobile
									onClick={handleCopy}
									green
									disabled={!pixResponse?.data.qrCode}
								>
									Copiar código
								</S.ButtonMobile>
								<p id='pix-code'>{pixResponse?.data.qrCode}</p>
								<S.ButtonDesktop
									onClick={handleCopy}
									green
									disabled={!pixResponse?.data.qrCode}
								>
									Copiar código
								</S.ButtonDesktop>
							</S.PixCodeBox>
						</S.PixWrapper>
					</S.WrapperInfos>
					<S.InstructionsBox>
						1. Entre no aplicativo da sua instituição e acesse o ambiente Pix;{' '}
						<br />
						2. Escolha a opção de “QR Code” ou "Copia e Cola” e leia/cole o
						código; <br /> 3. Confirme as informações e confirme o pagamento.{' '}
						<br />
						4. Aguarde, você receberá uma confirmação do pagamento.
					</S.InstructionsBox>
				</Container>
			</S.StyledSection>
		</>
	)
}
