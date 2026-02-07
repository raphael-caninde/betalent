import { useForm } from 'react-hook-form'

import { AuthModel } from '@/models'
import { AuthSchema } from '@/schemas'
// import { authService } from '@/services'
import { yupResolver } from '@hookform/resolvers/yup'

import * as S from '../styles'

export const FormSingUp = () => {
	const {
		handleSubmit,
		register,
		formState: { errors },
		reset,
	} = useForm<AuthModel.SignUpRequest>({
		resolver: yupResolver(AuthSchema.signUp),
		mode: 'all',
	})

	const onSubmit = handleSubmit((data) => {
		// void authService(data)
		// eslint-disable-next-line no-console
		reset()
	})

	return (
		<S.Form onSubmit={onSubmit}>
			<S.FieldsetSingUp>
				<S.Label htmlFor='name'>Nome</S.Label>
				<S.Input
					{...register('name')}
					id='name'
					placeholder='Digite seu nome...'
				/>
			</S.FieldsetSingUp>
			<S.FieldsetSingUp>
				<S.Label htmlFor='telephone'>Telefone</S.Label>
				<S.Input
					{...register('telephone')}
					id='telephone'
					placeholder='Digite seu telef...'
				/>
			</S.FieldsetSingUp>
			<S.Fieldset>
				<S.Label htmlFor='email'>Email</S.Label>
				<S.Input
					{...register('email')}
					id='email'
					placeholder='Digite seu email...'
				/>
			</S.Fieldset>
			<S.FieldsetSingUp>
				<S.Label htmlFor='password'>Senha</S.Label>
				<S.Input
					{...register('password')}
					id='password'
					type='password'
					placeholder='Digite a senha....'
				/>
			</S.FieldsetSingUp>
			<S.FieldsetSingUp>
				<S.Label htmlFor='passwordConfirmation'>Confirmar senha</S.Label>
				<S.Input
					{...register('passwordConfirmation')}
					id='passwordConfirmation'
					type='password'
					placeholder='Confirme a senh....'
				/>
			</S.FieldsetSingUp>
			<S.Flex>
				<S.Button>Entrar</S.Button>
			</S.Flex>
		</S.Form>
	)
}
