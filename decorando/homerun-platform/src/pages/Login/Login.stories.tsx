import React from 'react'
import { useForm } from 'react-hook-form'

import { Button, Input, Icon } from '@components/atoms'
import { SliderLogin } from '@components/molecules'
import { yupResolver } from '@hookform/resolvers/yup'
import { authenticateSchema } from '@schemas/auth/login.schema'

import { loginStyles } from './styles'

const { background, container } = loginStyles

type FormValues = {
	email: string
	password: string
}

export default {
	title: 'Page/Login',
}

export const Solid = () => {
	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm<FormValues>({ resolver: yupResolver(authenticateSchema) })

	// eslint-disable-next-line no-console
	const onSubmit = handleSubmit((data) => console.log(data))

	return (
		<section className={background()}>
			<div className={container()}>
				<a href='/'>
					<Icon title='logo DLS' name='logo' width={116} height={50} />
				</a>

				<div className='titles'>
					<h4>Seja bem vindo!</h4>
					<p>Realize o login para continuar.</p>
				</div>

				<form onSubmit={onSubmit}>
					<Input
						placeholder='Email'
						error={errors.email?.message}
						{...register('email')}
					/>
					<Input
						placeholder='Senha'
						type='password'
						error={errors.password?.message}
						{...register('password')}
					/>

					<Button onClick={onSubmit}>Entrar</Button>
				</form>

				<a className='link' href='/'>
					Esqueceu a senha?
				</a>

				<h5>
					Não tem cadastro aqui?{' '}
					<a className='link' href='/'>
						Cadastre-se!
					</a>
				</h5>
			</div>

			<SliderLogin />
		</section>
	)
}
