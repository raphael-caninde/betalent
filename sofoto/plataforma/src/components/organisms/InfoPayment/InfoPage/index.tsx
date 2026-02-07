'use client'
/* eslint-disable react/no-unescaped-entities */

import { Button, Container, Icon, Input, LoadingAnimation } from '@/components/atoms'

import * as S from './styles'
import CheckboxComponent from '@/components/atoms/Checkbox'
import { ChangeEvent, useEffect, useState } from 'react'
import { currencyConvert } from '@/helpers/currencyValue'
import PaymentService from '@/services/paymentServices'
import { toast } from 'react-hot-toast'
import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import orderService from '@/services/orderService'
import { OrderCartType } from '@/models/order.model'
import { CheckedIcon } from '../../../atoms/Icon/checked-icon'
import OrderSummary from '@/components/molecules/OrderSummary'
import AuthService from '@/services/authService'
import { SubmitHandler, useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { InfoPaymentSchema } from '@/schemas'
import ProfileService from '@/services/profileService'

interface InfoProfileValues extends FormData {
  name?: string
  email?: string
  cpf?: string
}

export default function InfoPage() {
	const [loading, setLoading] = useState<boolean>(true)
	const [list, setList] = useState<OrderCartType>()
	const [check, setCheck] = useState<boolean>(false)
	const [totalPrice, setTotalPrice] = useState<number>(0)

	const { data: session } = useSession()
	const searchParams = useSearchParams()!
	const router = useRouter()

  const {
		handleSubmit,
		setValue,
		watch,
		formState: { errors },
	} = useForm<InfoProfileValues>({
		resolver: yupResolver(InfoPaymentSchema.infoPicture),
		mode: 'all',
	})

	const typedSession = session?.user.user.response.token
	const orderId = Number(searchParams.get('orderId') || 0)

	const originalTotalValue = list?.items.image.reduce((accumulator, image) => {
		const price = image.originalValue
		return accumulator + price
	}, 0)

	const totalValue = list?.items.image.reduce((accumulator, image) => {
		const price = image.value
		return accumulator + price
	}, 0)

  const {
		name: nameValue,
		cpf: cpfValue,
	} = watch()

	const handlePaymentStepTwo: SubmitHandler<InfoProfileValues> = async (payload) => {
    const response = await ProfileService.profile(payload, typedSession)

		if (check && response) {
			try {
				setLoading(true)
				await PaymentService.paymentStepTwo({
					orderId: orderId,
					paymentMethod: 'pix',
					token: typedSession,
				})
				router.push(`/pagamento/pix?orderId=${orderId}`)
			} catch (error: any) {
				setLoading(false)
				toast.error('Erro ao efetuar compra.', {
					position: 'bottom-right',
				})
			}
		}
	}

	useEffect(() => {
		async function getAllInfo() {
			if (typedSession) {
        const perfil = await AuthService.profile(typedSession)
				const { response: response } = await orderService.getOrder(
					orderId,
					typedSession
				)

        if (perfil) {
					setValue('name', perfil.name)
					setValue('cpf', perfil?.cpf || '')
          setValue('email', perfil.email)
				}

				setList(response.cart)
				setTotalPrice(response.value)

				setLoading(false)
			}
		}

		getAllInfo()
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

	return (
		<>
      <form onSubmit={handleSubmit(handlePaymentStepTwo)}>
        <S.StyledSection>
          <Container>
            <S.WrapperReturn>
              <S.ArrowLeft name='chevron-down' width={20} height={20} />
              <S.LinkReturn href='/carrinho'>Voltar</S.LinkReturn>
            </S.WrapperReturn>

            <S.Title small='true'>Informações de pagamento</S.Title>
          </Container>
          <S.StyledContainer>
            <S.Wrapper>
            <S.WrapperInfos>
                  <S.HeaderInfos>
                    <S.TitleItens medium='true'>
                      Informações pessoais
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
                        type='text'
                        placeholder='Digite seu nome completo'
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
                        type='text'
                        placeholder='Digite seu CPF'
                        error={errors.cpf}
                        errorDescription={errors.cpf && errors?.cpf?.message}
                        mask='999.999.999-99'
                      />
                    </S.InputWrapper>
                  </S.CardInfos>
                </S.WrapperInfos>
              <div>
                <S.TitleMethodPayment small='true'>
                  Selecione o método de pagamento
                </S.TitleMethodPayment>
                <S.PixRadioBox>
                  <label>Pix</label>
                  <S.PixRadioButton type='radio' checked />
                </S.PixRadioBox>
              </div>
            </S.Wrapper>

            <S.PaymentWrapper>
              <S.PaymentBox>
                <S.PaymentTitle>Resumo da compra</S.PaymentTitle>
                <S.Divider />
                {list?.items.image.map((item) => {
                  return (
                    <div key={item.id}>
                      <S.CardItems>
                        <S.ImageUnit
                          alt={item.id || ''}
                          src={item.previewLink}
                          width={148}
                          height={144}
                        />
                        <S.WrapperDescription>
                          <div>
                            <S.TextDescription>
                              {item.type === 'combo' ? 'Combo de fotos' : 'Foto'}
                            </S.TextDescription>
                            <S.IdDescription>
                              <span>ID:</span> {item.eventImages.imagesId[0]}
                            </S.IdDescription>

                            {item.type === 'combo' && (
                              <S.TextDescriptionComboLengh>
                                Quantidade: {item.eventImages.imagesId.length}{' '}
                                {item.eventImages.imagesId.length > 1
                                  ? 'fotos'
                                  : 'foto'}
                              </S.TextDescriptionComboLengh>
                            )}
                          </div>
                          <S.PriceBoxDescription>
                            {/* 	<S.DiscountText>De: R$ 29,90</S.DiscountText> */}
                            {item.value === item.originalValue ||
                            !item.originalValue ? (
                              <S.PriceText>
                                {item.originalValue
                                  ? currencyConvert(item.originalValue)
                                  : currencyConvert(item.value)}
                              </S.PriceText>
                            ) : (
                              <>
                                <S.DiscountText>
                                  <CheckedIcon />
                                  DESCONTO NO TOTAL
                                </S.DiscountText>
                                <S.PriceTextNull style={{textDecoration:'none'}}>
                                  {currencyConvert(item.originalValue)}
                                </S.PriceTextNull>
                              </>
                            )}
                          </S.PriceBoxDescription>
                        </S.WrapperDescription>
                      </S.CardItems>
                      <S.Divider />
                    </div>
                  )
                })}

                <S.PriceBox>
                  {originalTotalValue === totalValue ? (
                    <>
                      <p>Total do pedido:</p>
                      <span>{currencyConvert(totalValue!)}</span>
                    </>
                  ) : (
                    <>
                      <S.PaymentDiscontBox>
                        <S.DiscountTextTotal>
                          <CheckedIcon />
                          TOTAL COM DESCONTO:
                        </S.DiscountTextTotal>
                        <OrderSummary
                          oldPrice={originalTotalValue!}
                          newPrice={totalValue!}
                        />
                      </S.PaymentDiscontBox>
                    </>
                  )}
                </S.PriceBox>
              </S.PaymentBox>
              <S.CheckboxContainer>
                <CheckboxComponent
                  label='Declaro que li e aceito os Termos de Uso'
                  onCheck={setCheck}
                  checked={check}
                />
              </S.CheckboxContainer>
              {/* 	<Link href='/pagamento/pix'>
                <Button green='true'>Efetuar compra</Button>
              </Link> */}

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

		</>
	)
}
