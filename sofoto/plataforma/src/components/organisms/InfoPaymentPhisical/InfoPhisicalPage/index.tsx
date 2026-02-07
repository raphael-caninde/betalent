'use client'
/* eslint-disable react/no-unescaped-entities */

import { ChangeEvent, useEffect, useState } from 'react'

import {
	Button,
	Container,
	Icon,
	Input,
	LoadingAnimation,
	ModalValidCep,
} from '@/components/atoms'

import * as S from './styles'
import CheckboxComponent from '@/components/atoms/Checkbox'

import { currencyConvert } from '@/helpers/currencyValue'
import PaymentService from '@/services/paymentServices'
import { toast } from 'react-hot-toast'
import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { SubmitHandler, useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { InfoPaymentSchema } from '@/schemas'
import ProfileService from '@/services/profileService'
import AuthService from '@/services/authService'
import orderService from '@/services/orderService'
import { OrderProductType } from '@/models/order.model'
import { validateCEP } from '@/helpers/validateCep'
import ImageInfoPhisicalProduct from '@/components/molecules/ImageInfoPhisicalProduct'

interface InfoProfileValues {
	name: string
	cpf: string
	cep: string
	address: string
	state: string
	city: string
	complement: string
	neighborhood: string
	number: string
	check: boolean
}

export default function InfoPhisicalPages() {
	const [loading, setLoading] = useState<boolean>(true)
	const [list, setList] = useState<Array<OrderProductType>>([])
	const [totalPrice, setTotalPrice] = useState<number>(0)
	const [check, setCheck] = useState<boolean>(false)
	const [showModalValidCep, setShowModalValidCep] = useState<boolean>(false)
	const [errorValidCep, SetErrorValidCep] = useState<boolean>(false)

	const { data: session } = useSession()

	const searchParams = useSearchParams()!

	const router = useRouter()

	const {
		handleSubmit,
		setValue,
		watch,
		formState: { errors },
	} = useForm<InfoProfileValues>({
		resolver: yupResolver(InfoPaymentSchema.info),
		mode: 'all',
	})

	const typedSession = session?.user.user.response.token
	const orderId = Number(searchParams.get('orderId') || 0)

	/* 	const totalValue = list.reduce((accumulator, produto) => {
		const price = parseFloat(produto?.product?.price || '0')
		return accumulator + price
	}, 0) */

	const {
		name: nameValue,
		cpf: cpfValue,
		check: checkValue,
		cep: cepValue,
		address: addressValue,
		number: numberValue,
		neighborhood: neighborhoodValue,
		complement: complementValue,
		city: cityValue,
		state: stateValue,
	} = watch()

	useEffect(() => {
		const checkZipCode = async (cep: string) => {
			fetch(`https://viacep.com.br/ws/${cep}/json/`)
				.then((response) => response.json())
				.then((data) => {
					if (data.erro) {
						return new Error(data.erro)
					} else {
						if (data.bairro) {
							setValue('neighborhood', data.bairro)
						}
						if (data.localidade) {
							setValue('city', data.localidade)
						}
						if (data.uf) {
							setValue('state', data.uf)
						}
						if (data.logradouro) {
							setValue('address', data.logradouro)
						}
					}
				})
		}

		if (cepValue && cepValue.replace(/[^\d]/g, '').length === 8) {
			checkZipCode(cepValue)
		}
	}, [cepValue])

	const handlePaymentStepOne: SubmitHandler<InfoProfileValues> = async ({
		cpf,
		address,
		cep,
		city,
		complement,
		neighborhood,
		number,
		state,
	}) => {
		if (check) {
			try {
				const validCep = validateCEP(cep)
				if (!validCep) {
					throw new Error('validCep')
				}
				SetErrorValidCep(false)

				await PaymentService.physicalPaymentStepTwo(
					{
						orderId: orderId,
						paymentMethod: 'pix',
						address: {
							address,
							cep,
							city,
							complement,
							neighborhood,
							number,
							state,
						},
						cpf,
					},
					typedSession
				)
				router.push(`/pagamento/pix-fisico?orderId=${orderId}`)
			} catch (error: any) {
				if (error.message === 'validCep') {
					SetErrorValidCep(true)
					setShowModalValidCep(true)
					return null
				}
				toast.error('Erro ao efetuar compra.', {
					position: 'bottom-right',
				})
			}
		}
	}

	useEffect(() => {
		setValue('check', check)
	}, [check])

	useEffect(() => {
		async function getAllInfo() {
			if (typedSession) {
				const perfilResponse = await AuthService.profile(typedSession)
				const { response: addressResponse } = await ProfileService.getAddress(
					typedSession
				)

				if (perfilResponse) {
					setValue('name', perfilResponse.name)
					setValue('cpf', perfilResponse?.cpf || '')
				}
				if (addressResponse) {
					setValue('address', addressResponse.address)
					setValue('cep', addressResponse.cep)
					setValue('number', addressResponse.number)
					setValue('neighborhood', addressResponse.neighborhood)
					setValue('complement', addressResponse.complement || '')
					setValue('city', addressResponse.city)
					setValue('state', addressResponse.state)
				}

				const { response: response } = await orderService.getOrder(
					orderId,
					typedSession
				)

				setList(response.orderProducts)
				setTotalPrice(response.value)

				setLoading(false)
			}
		}

		getAllInfo()
	}, [typedSession])

	if (loading) {
		return (
			<S.StyledSection>
				<Container></Container>
				<LoadingAnimation />
			</S.StyledSection>
		)
	}

	return (
		<>
			<form onSubmit={handleSubmit(handlePaymentStepOne)}>
				<S.StyledSection>
					<Container>
						<S.WrapperReturn>
							<S.ArrowLeft name='chevron-down' width={20} height={20} />
							<S.LinkReturn href='/carrinho-fisico'>Voltar</S.LinkReturn>
						</S.WrapperReturn>
					</Container>

					<S.StyledContainer>
						<S.Wrapper>
							<S.WrapperInfos>
								<S.HeaderInfos>
									<S.TitleItens medium='true'>
										1 - Informações pessoais
									</S.TitleItens>
								</S.HeaderInfos>
								<S.Divider />
								<S.CardInfos>
									<S.InputWrapper>
										<S.Label>Nome completo</S.Label>
										<Input
											value={nameValue}
											onChange={(e: ChangeEvent<HTMLInputElement>) => {
												setValue('name', e.currentTarget.value)
											}}
											id='name'
											type='name'
											placeholder={
												session ? session.user?.name ?? '' : 'Nome completo'
											}
											error={errors.name}
											errorText
										/>
									</S.InputWrapper>

									<S.InputWrapper>
										<S.Label>CPF</S.Label>
										<Input
											value={cpfValue}
											onChange={(e: ChangeEvent<HTMLInputElement>) => {
												setValue('cpf', e.currentTarget.value)
											}}
											id='cpf'
											type='name'
											placeholder='CPF'
											error={errors.cpf}
											errorText
											mask='999.999.999-99'
										/>
									</S.InputWrapper>
								</S.CardInfos>
							</S.WrapperInfos>

							<S.WrapperInfos>
								<S.HeaderInfos>
									<S.TitleItens medium='true'>
										2 - Endereço de entrega
									</S.TitleItens>
								</S.HeaderInfos>
								<S.Divider />
								<S.CardInfos>
									<S.AddressBox>
										<S.InputAddressWrapper>
											<S.Label>Cep</S.Label>
											<Input
												value={cepValue}
												onChange={(e: ChangeEvent<HTMLInputElement>) =>
													setValue('cep', e.currentTarget.value)
												}
												id='cep'
												type='text'
												placeholder='00000-000'
												error={errors.cep}
												errorText
												mask='99999-999'
											/>
										</S.InputAddressWrapper>
										<S.InputAddressWrapper>
											<S.Label>Endereço</S.Label>
											<Input
												value={addressValue}
												onChange={(e: ChangeEvent<HTMLInputElement>) =>
													setValue('address', e.currentTarget.value)
												}
												id='address'
												type='text'
												placeholder='Digite seu endereço aqui'
												error={errors.address}
												errorText
											/>
										</S.InputAddressWrapper>

										<S.NumberInput>
											<S.Label>Nº</S.Label>
											<Input
												value={numberValue}
												onChange={(e: ChangeEvent<HTMLInputElement>) =>
													setValue('number', e.currentTarget.value)
												}
												id='number'
												type='text'
												placeholder='0000'
												error={errors.number}
												errorText
											/>
										</S.NumberInput>

										<S.NeighborhoodInput>
											<S.Label>Bairro</S.Label>
											<Input
												value={neighborhoodValue}
												onChange={(e: ChangeEvent<HTMLInputElement>) =>
													setValue('neighborhood', e.currentTarget.value)
												}
												id='neighborhood'
												type='text'
												placeholder='Digite seu bairro aqui'
												error={errors.neighborhood}
												errorText
											/>
										</S.NeighborhoodInput>

										<S.ComplementInput>
											<S.Label>Complemento</S.Label>
											<Input
												value={complementValue}
												onChange={(e: ChangeEvent<HTMLInputElement>) =>
													setValue('complement', e.currentTarget.value)
												}
												id='complement'
												type='text'
												placeholder='Casa, apartamento etc...'
												errorText
											/>
										</S.ComplementInput>

										<S.InputAddressWrapper>
											<S.Label>Cidade</S.Label>
											<Input
												value={cityValue}
												onChange={(e: ChangeEvent<HTMLInputElement>) =>
													setValue('city', e.currentTarget.value)
												}
												id='city'
												type='text'
												placeholder='Cidade'
												error={errors.city}
												errorText
											/>
										</S.InputAddressWrapper>

										<S.InputAddressWrapper>
											<S.Label>Estado</S.Label>
											<Input
												value={stateValue}
												onChange={(e: ChangeEvent<HTMLInputElement>) =>
													setValue('state', e.currentTarget.value)
												}
												id='state'
												type='text'
												placeholder='Estado'
												error={errors.state}
												errorText
											/>
										</S.InputAddressWrapper>
									</S.AddressBox>
								</S.CardInfos>

								{errorValidCep && (
									<S.ErrorCepContainer>
										<h2>**Não há entrega disponível para sua região.</h2>
										<h3>
											Por favor, entre em contato conosco pelo link{' '}
											<a
												href='https://api.whatsapp.com/send?phone=5511984737591'
												target='_blank'
											>
												whatsapp.linkaqui.br
											</a>
											, para verificar se há outra possibilidade de entrega de
											nossos produtos em sua localidade.
										</h3>
									</S.ErrorCepContainer>
								)}
							</S.WrapperInfos>

							<S.WrapperInfos>
								<S.HeaderInfos>
									<S.TitleItens medium='true'>
										3 - Selecione o método de pagamento
									</S.TitleItens>
								</S.HeaderInfos>
								<S.Divider />
								<S.CardInfos>
									<S.PixRadioBox>
										<div
											style={{
												display: 'flex',
												alignItems: 'center',
												gap: '16px',
											}}
										>
											<S.PixRadioButton type='radio' checked />
											<label>Pix</label>
										</div>
										<Icon name='pix-base' width='30px' height='30px' />
									</S.PixRadioBox>
								</S.CardInfos>
							</S.WrapperInfos>
						</S.Wrapper>

						<S.PaymentWrapper>
							<S.PaymentBox>
								<S.PaymentTitle>Resumo da compra</S.PaymentTitle>
								<S.Divider />
								{list.map((item, index) => {
									return (
										<div key={item.createdAt}>
											<S.CardItems>
												<S.ImageUnit
													src={
														item?.product?.subTypeId === 3
															? '/images/PhisicalProducts/trophy-1.jpg'
															: '/images/PhisicalProducts/frame-1.jpg'
													}
													width={80}
													height={50}
												/>
												<S.WrapperDescription>
													<ImageInfoPhisicalProduct {...item} />

													<S.PriceBoxDescription>
														<S.PriceText>
															{currencyConvert(item?.product?.price || 0)}
														</S.PriceText>
													</S.PriceBoxDescription>
												</S.WrapperDescription>
											</S.CardItems>

											{list.length === 1 + index && (
												<S.Shipping>
													<p>Frete</p> <p>-</p>
												</S.Shipping>
											)}

											<S.Divider />
										</div>
									)
								})}

								<S.PriceBox>
									<p>Total do pedido</p>{' '}
									<span>{currencyConvert(totalPrice)}</span>
								</S.PriceBox>
							</S.PaymentBox>
							<S.CheckboxContainer>
								<CheckboxComponent
									label='Declaro que li e aceito os Termos de Uso'
									onCheck={setCheck}
									checked={checkValue}
									error={!!errors.check}
								/>
							</S.CheckboxContainer>

							<Button type='submit' green>
								Efetuar compra
							</Button>

							<S.SecureBox>
								<Icon name='secure' width={31} height={31} />
								<p>
									Ambiente 100% Seguro. Transações criptografadas e transmitidas
									com segurança 256-Bit SSL. SóFoto- CNPJ: 21.400.949/0001-59 -
									Rodovia SP 300, na cidade de Jundiaí - São Paulo
								</p>
							</S.SecureBox>
						</S.PaymentWrapper>
					</S.StyledContainer>
				</S.StyledSection>
			</form>

			<ModalValidCep
				open={showModalValidCep}
				setIsOpen={setShowModalValidCep}
			/>
		</>
	)
}
