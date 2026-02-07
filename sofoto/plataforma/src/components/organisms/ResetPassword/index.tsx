'use client'

import { ChangeEvent, useEffect, useState } from 'react'
import { DefaultLink } from '@/components/atoms'

import * as S from './styles'
import { useForm, SubmitHandler } from 'react-hook-form'

import AuthService from '@/services/authService'
import { signIn } from 'next-auth/react'
import { cartStore } from '@/store/ducks/cart'

interface RecoveryProps {
	email: string
	password: string
	passwordConfirmation: string
}

export default function ResetPassword() {
	const [token, setToken] = useState('')

	const { handleSubmit, setValue } = useForm<RecoveryProps>({
		mode: 'all',
	})

	useEffect(() => {
		const params = new URLSearchParams(window.location.search)
		const queryToken = params.get('token') || ''
		setToken(queryToken)
	}, [])

	async function changePassword({
		email,
		password,
		passwordConfirmation,
	}: RecoveryProps) {
		const submitRecovery = AuthService.changePassword({
			email,
			password,
			passwordConfirmation,
			token,
		})

		const result = await signIn('credentials', {
			email,
			password,
			redirect: false,
		})

		if (result?.error === null) {
			if (cartStore.listCartItems.length > 0) {
				window.location.href = '/carrinho'
			} else {
				window.location.href = '/'
			}
		}
	}

	const onSubmit: SubmitHandler<RecoveryProps> = ({
		email,
		password,
		passwordConfirmation,
	}) => {
		changePassword({ email, password, passwordConfirmation })
	}

	return (
		<S.StyledSection>
			<S.StyledContainer>
				<S.LoginWrapper>
					<S.Title>Redefinir senha</S.Title>
					<S.FormWrapper onSubmit={handleSubmit(onSubmit)}>
						<S.Label>
							Email
							<S.InputStyled
								onChange={(e: ChangeEvent<HTMLInputElement>) =>
									setValue('email', e.currentTarget.value)
								}
								id='email'
								type='email'
								placeholder='Digite seu email...'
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
								placeholder='Digite a nova senha...'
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
								placeholder='Confirme a nova senha...'
							/>
						</S.Label>

						<S.LoginButton type='submit'>Redefinir</S.LoginButton>
					</S.FormWrapper>

					<S.FooterLinks>
						<div>
							Não tem conta?
							<DefaultLink loginlinks={true} href='/entrar'>
								Cadastre-se
							</DefaultLink>
						</div>
						<DefaultLink loginlinks={true} href='/entrar'>
							Me lembrei
						</DefaultLink>
					</S.FooterLinks>
				</S.LoginWrapper>
			</S.StyledContainer>
		</S.StyledSection>
	)
}
