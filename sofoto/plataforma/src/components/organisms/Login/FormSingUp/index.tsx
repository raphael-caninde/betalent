'use client'

import { ChangeEvent } from 'react'

import * as S from './styles'
import { useForm, SubmitHandler, Controller } from 'react-hook-form'
import { signIn } from 'next-auth/react'
import { AuthSchema } from '@/schemas'
import { yupResolver } from '@hookform/resolvers/yup'
import AuthService from '@/services/authService'
import { toast } from 'react-hot-toast'

import { cartStore } from '@/store/ducks/cart'
import { clearPhoneNumber } from '@/helpers/clearPhoneNumber'
import { useSearchParams } from 'next/navigation'
interface SignUpFormValues {
	name: string
	instagram: string
	telephone: string
	email: string
	emailConfirmation: string
	passwordConfirmation: string
	password: string
}

export default function SignUpForm() {
	const {
		handleSubmit,
		setValue,
		control,
		formState: { errors },
	} = useForm<SignUpFormValues>({
		resolver: yupResolver(AuthSchema.signUp),
		mode: 'all',
	})

	const searchParams = useSearchParams()
	const callbackUrl = searchParams.get('callbackUrl')

	async function Register({
		name,
		telephone,
		instagram,
		email,
		emailConfirmation,
		passwordConfirmation,
		password,
	}: SignUpFormValues) {
		const resultRegister = await AuthService.register({
			name,
			telephone,
			instagram,
			email,
			emailConfirmation,
			passwordConfirmation,
			password,
		})
		const result = await signIn('credentials', {
			email,
			password,
			redirect: false,
		})

		if (result?.error === null) {
			if (callbackUrl) {
				window.location.href = callbackUrl
			} else if (cartStore.listCartItems.length > 0) {
				window.location.href = '/carrinho'
			} else {
				window.location.href = '/'
			}
		}

		if (result?.error && result?.ok) {
			toast.error('Usuário ou senha inválidos.', {
				position: 'bottom-right',
			})
		}

		if (result?.error && !result?.ok) {
			toast.error(
				'Ocorreu algum problema em nossos servidores, tente novamente mais tarde.',
				{
					position: 'bottom-right',
				}
			)
		}
	}

	const onSubmitForm: SubmitHandler<SignUpFormValues> = ({
		name,
		telephone,
		instagram,
		email,
		emailConfirmation,
		passwordConfirmation,
		password,
	}) => {
		Register({
			name,
			telephone: clearPhoneNumber(telephone),
			instagram,
			email,
			emailConfirmation,
			passwordConfirmation,
			password,
		})
	}

	return (
		<S.LoginWrapper>
			<S.Title>Cadastrar</S.Title>
			<S.FormWrapper onSubmit={handleSubmit(onSubmitForm)}>
				<S.PasswordWrapper>
					<S.Label>
						Nome completo
						<S.InputStyled
							onChange={(e: ChangeEvent<HTMLInputElement>) =>
								setValue('name', e.currentTarget.value)
							}
							id='name'
							type='name'
							placeholder='Digite seu nome...'
							error={errors.name}
						/>
					</S.Label>

					<S.Label>
						Telefone
						<S.InputStyled
							onChange={(e: ChangeEvent<HTMLInputElement>) =>
								setValue('telephone', e.currentTarget.value)
							}
							mask='(99) 9 9999-9999'
							id='telephone'
							type='telephone'
							placeholder='Digite seu telefone...'
							error={errors.telephone}
						/>
					</S.Label>
				</S.PasswordWrapper>

				<S.PasswordWrapper>
					<S.Label>
						Instagram
						<Controller
							control={control}
							render={({ field: { onChange, value } }) => (
								<S.InputStyled
									onChange={(e) => {
										if (e.currentTarget.value === '@') {
											onChange('')
										} else {
											onChange(
												value.startsWith('@')
													? e.currentTarget.value
													: `@${e.currentTarget.value}`
											)
										}
									}}
									id='instagram'
									type='instagram'
									placeholder='Ex: @username'
									error={errors.instagram}
									value={value}
								/>
							)}
							name='instagram'
							defaultValue=''
						/>
					</S.Label>
				</S.PasswordWrapper>

				<S.PasswordWrapper>
					<S.Label>
						Email
						<S.InputStyledEmail
							onChange={(e: ChangeEvent<HTMLInputElement>) =>
								setValue('email', e.currentTarget.value.toLowerCase())
							}
							id='email'
							type='email'
							placeholder='Digite seu email...'
							error={errors.email}
						/>
					</S.Label>

					<S.Label>
						Confirmar email
						<S.InputStyledEmail
							onChange={(e: ChangeEvent<HTMLInputElement>) =>
								setValue(
									'emailConfirmation',
									e.currentTarget.value.toLowerCase()
								)
							}
							id='emailConfirmation'
							type='emailConfirmation'
							placeholder='Confirme seu email...'
							error={errors.emailConfirmation}
						/>
					</S.Label>
				</S.PasswordWrapper>

				<S.PasswordWrapper>
					<S.Label>
						Senha
						<S.InputStyled
							onChange={(e: ChangeEvent<HTMLInputElement>) =>
								setValue('password', e.currentTarget.value)
							}
							id='password'
							type='password'
							placeholder='Digite sua senha...'
							error={errors.password}
						/>
					</S.Label>
					<S.Label>
						Confirmar senha
						<S.InputStyled
							onChange={(e: ChangeEvent<HTMLInputElement>) =>
								setValue('passwordConfirmation', e.currentTarget.value)
							}
							id='passwordConfirmation'
							type='password'
							placeholder='Confirme sua senha...'
							error={errors.passwordConfirmation}
						/>
					</S.Label>
					{/* {errors.password && <span>{errors.password.message}</span>} */}
				</S.PasswordWrapper>

				<S.LoginButton type='submit'>Cadastrar</S.LoginButton>
			</S.FormWrapper>
		</S.LoginWrapper>
	)
}
