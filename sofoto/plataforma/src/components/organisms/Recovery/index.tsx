'use client'

import { ChangeEvent } from 'react'
import { DefaultLink } from '@/components/atoms'

import * as S from './styles'
import { useForm, SubmitHandler } from 'react-hook-form'

import { toast } from 'react-hot-toast'
import AuthService from '@/services/authService'

interface RecoveryProps {
	email: string
}

export default function Recovery() {
	const { handleSubmit, setValue } = useForm<RecoveryProps>({
		mode: 'all',
	})

	const onSubmit: SubmitHandler<RecoveryProps> = ({ email }) => {
		const submitRecovery = AuthService.forgot(email)

		toast.success('Email de recuperação de senha enviado.', {
			position: 'bottom-right',
		})
	}

	return (
		<S.StyledSection>
			<S.StyledContainer>
				<S.LoginWrapper>
					<S.Title>Esqueci minha senha</S.Title>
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

						<S.LoginButton type='submit'>Entrar</S.LoginButton>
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
