import { useForm } from 'react-hook-form'

import { AuthModel } from '@/models'
import { AuthSchema } from '@/schemas'
import AuthService from '@/services/authService'
import { yupResolver } from '@hookform/resolvers/yup'

import * as S from '../styles'

export const FormSignIn = () => {
	const { handleSubmit, register, reset } = useForm<AuthModel.SingInRequest>({
		resolver: yupResolver(AuthSchema.singIn),
		mode: 'all',
	})

	// continuar e substituir pelo next auth -> authState
	const onSubmit = handleSubmit((data) => {
		void AuthService.login(data)
		reset()
	})

	return (
		<S.Form onSubmit={onSubmit}>
			<S.Fieldset>
				<S.Label htmlFor='email'>Email</S.Label>
				<S.Input
					{...register('email')}
					id='email'
					type='email'
					placeholder='Digite seu email...'
				/>
			</S.Fieldset>
			<S.Fieldset>
				<S.Label htmlFor='password'>Senha</S.Label>
				<S.Input
					{...register('password')}
					id='password'
					type='password'
					placeholder='Digite sua senha...'
				/>
			</S.Fieldset>
			<S.Flex>
				<S.Button>Entrar</S.Button>
			</S.Flex>
		</S.Form>
	)
}
