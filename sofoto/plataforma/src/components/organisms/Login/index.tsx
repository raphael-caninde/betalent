'use client'

import { ChangeEvent, useEffect, useState } from 'react'
import { DefaultLink } from '@/components/atoms'
import * as S from './styles'
import { useForm } from 'react-hook-form'
import { AuthSchema } from '@/schemas'
import { yupResolver } from '@hookform/resolvers/yup'
import SignUpForm from './FormSingUp'
import { toast } from 'react-hot-toast'
import { useSearchParams } from 'next/navigation'
import AuthService from '@/services/authService'
import { useAuthLogin } from '@/hooks/useAuthLogin'
import { Api } from '@/config/api'

interface LoginFormValues {
	email: string
	password: string
	whatsPassword?: string
}

interface SignUpFormValues {
	name: string
	telephone: string
	email: string
	passwordConfirmation: string
	password: string
}

export default function Login() {
	const [whatsappLogin, setWhatsappLogin] = useState(false)
	const [buttonCooldown, setButtonCooldown] = useState(0)
	const [codeValidity, setCodeValidity] = useState(0)
	const [codeSent, setCodeSent] = useState(false)

	const {
		handleSubmit,
		setValue,
		watch,
		formState: { errors, isValid },
	} = useForm<LoginFormValues | SignUpFormValues>({
		resolver: yupResolver(
			whatsappLogin ? AuthSchema.whatsappLogin : AuthSchema.singIn
		),
		mode: 'onChange',
	})

	const searchParams = useSearchParams()
	const callbackUrl = searchParams.get('callbackUrl')
	const error = searchParams.get('error')
	const email = watch('email')
	const { onSubmitAuth } = useAuthLogin({ callbackUrl })

	useEffect(() => {
		if (error) {
			Api.post(`/login/error?error=${error}`).catch(() => {})
		}
	}, [])

	useEffect(() => {
		if (buttonCooldown > 0) {
			const timer = setTimeout(
				() => setButtonCooldown(buttonCooldown - 1),
				1000
			)
			return () => clearTimeout(timer)
		}
	}, [buttonCooldown])

	useEffect(() => {
		if (codeValidity > 0) {
			const timer = setTimeout(() => setCodeValidity(codeValidity - 1), 1000)
			return () => clearTimeout(timer)
		}
	}, [codeValidity])

	const sendCode = async () => {
		if (!watch('email') || errors.email) {
			toast.error('Por favor, insira um email válido', {
				position: 'bottom-right',
			})
			return
		}

		setButtonCooldown(30)
		setCodeValidity(600)
		setCodeSent(true)

		await AuthService.getToken({ email })
	}

	const handleAutoFill = (e: React.AnimationEvent<HTMLInputElement>) => {
		if (e.animationName === 'onAutoFillStart') {
			const { name, value } = e.currentTarget

			setValue(name as any, value, {
				shouldDirty: true,
				shouldTouch: true,
				shouldValidate: true,
			})
		}
	}

	return (
		<S.StyledSection>
			<S.StyledContainer>
				{!whatsappLogin ? (
					<S.LoginWrapper>
						<S.Title>Entrar</S.Title>
						<S.FormWrapper
							onSubmit={handleSubmit((data) =>
								onSubmitAuth({
									email: data.email,
									password: data.password,
								})
							)}
						>
							<S.Label>
								Email
								<S.InputStyledEmail
									onChange={(e: ChangeEvent<HTMLInputElement>) =>
										setValue('email', e.currentTarget.value.toLowerCase())
									}
									id='email'
									type='email'
									placeholder='Digite seu email...'
									onAnimationStart={handleAutoFill}
								/>
							</S.Label>
							<S.Label>
								Senha
								<S.InputStyled
									onChange={(e: ChangeEvent<HTMLInputElement>) =>
										setValue('password', e.currentTarget.value)
									}
									id='password'
									type='password'
									placeholder='Digite sua senha...'
									onAnimationStart={handleAutoFill}
								/>
							</S.Label>
							<div
								style={{
									display: 'flex',
									width: '100%',
									justifyContent: 'flex-end',
								}}
							>
								<DefaultLink loginlinks={true} href='/recuperar-senha'>
									Esqueci minha senha
								</DefaultLink>
							</div>
							<S.LoginButton type='submit'>Entrar</S.LoginButton>

							<S.DividerWithText>
								<S.DividerLine />
								<span>ou</span>
								<S.DividerLine />
							</S.DividerWithText>

							<S.FooterLinks>
								<S.WhatsAppButton onClick={() => setWhatsappLogin(true)}>
									<div
										style={{
											margin: 0,
											display: 'flex',
											alignItems: 'center',
											justifyContent: 'center',
										}}
									>
										<img
											src='/images/Login/whatsapp.png'
											alt='WhatsApp'
											width={20}
											height={20}
										/>
									</div>
									Entrar com WhatsApp
								</S.WhatsAppButton>
							</S.FooterLinks>
						</S.FormWrapper>
					</S.LoginWrapper>
				) : (
					<S.LoginWrapper>
						<S.Title>Entrar com WhatsApp</S.Title>
						<S.FormWrapper
							onSubmit={handleSubmit((data: LoginFormValues) =>
								onSubmitAuth({
									email: data.email,
									token: data.whatsPassword,
								})
							)}
						>
							<S.Label>
								Email
								<S.InputStyledEmail
									onChange={(e: ChangeEvent<HTMLInputElement>) =>
										setValue('email', e.currentTarget.value.toLowerCase(), {
											shouldValidate: true,
										})
									}
									id='email'
									type='email'
									placeholder='Digite seu email...'
								/>
							</S.Label>
							<S.LoginButton
								type='button'
								onClick={sendCode}
								disabled={
									buttonCooldown > 0 || !watch('email') || !!errors.email
								}
							>
								Enviar Código {buttonCooldown > 0 && `(${buttonCooldown}s)`}
							</S.LoginButton>
							{codeSent && codeValidity > 0 && (
								<span
									style={{
										display: 'flex',
										width: '100%',
										marginBottom: '36px',
									}}
								>
									Código válido por {Math.floor(codeValidity / 60)}:
									{String(codeValidity % 60).padStart(2, '0')}
								</span>
							)}

							<S.Label>
								Digite os 6 dígitos enviados ao seu WhatsApp
								<S.InputStyled
									onChange={(e: ChangeEvent<HTMLInputElement>) => {
										const numericValue = e.target.value.replace(/\D/g, '')
										setValue('whatsPassword', numericValue, {
											shouldValidate: true,
										})
									}}
									id='whatsPassword'
									type='text'
									inputMode='numeric'
									pattern='[0-9]*'
									placeholder='Digite o código...'
									maxLength={6}
									value={watch('whatsPassword') || ''}
								/>
							</S.Label>

							<S.LoginButton type='submit' disabled={!isValid || !codeSent}>
								Entrar
							</S.LoginButton>
							<S.DividerWithText>
								<S.DividerLine />
								<span>ou</span>
								<S.DividerLine />
							</S.DividerWithText>
							<div
								style={{
									display: 'flex',
									width: '100%',
									justifyContent: 'center',
									alignItems: 'center',
								}}
							>
								<S.LoginButton
									style={{ marginTop: '0' }}
									onClick={() => setWhatsappLogin(!whatsappLogin)}
								>
									Fazer login com senha
								</S.LoginButton>
							</div>
						</S.FormWrapper>
					</S.LoginWrapper>
				)}

				<S.DividerVertical />
				<S.DividerHorizontal />

				<SignUpForm />
			</S.StyledContainer>
		</S.StyledSection>
	)
}
