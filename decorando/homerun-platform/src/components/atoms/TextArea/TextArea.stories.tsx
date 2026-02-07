import React from 'react'
import { useForm } from 'react-hook-form'

import { yupResolver } from '@hookform/resolvers/yup'
import { recoveryEmailSchema } from '@schemas/auth/login.schema'
import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { TextArea } from '.'

export default {
	title: 'Atoms/TextArea',
	component: TextArea,
} as ComponentMeta<typeof TextArea>

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

type FormValues = {
	email: string
}

export const Solid: ComponentStory<typeof TextArea> = () => {
	const {
		register,
		formState: { errors },
	} = useForm<FormValues>({ resolver: yupResolver(recoveryEmailSchema) })

	return (
		<div>
			<div className={wrapper()}>
				<TextArea
					placeholder='Escreva seu comentário'
					error={errors.email?.message}
					{...register('email')}
				/>
			</div>
		</div>
	)
}

export const SolidError: ComponentStory<typeof TextArea> = () => {
	const { register } = useForm<FormValues>({
		resolver: yupResolver(recoveryEmailSchema),
	})

	return (
		<div>
			<div className={wrapper()}>
				<TextArea
					placeholder='Escreva seu comentário'
					error='Escreva seu comentário'
					invalid
					{...register('email')}
				/>
			</div>
		</div>
	)
}
