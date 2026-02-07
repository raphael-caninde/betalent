import React from 'react'
import { useForm } from 'react-hook-form'

import { yupResolver } from '@hookform/resolvers/yup'
import { recoveryEmailSchema } from '@schemas/auth/login.schema'
import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { Input } from './index'

export default {
	title: 'Atoms/InputBase',
	component: Input,
} as ComponentMeta<typeof Input>

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

type FormValues = {
	email: string
}

export const Solid: ComponentStory<typeof Input> = () => {
	const {
		register,
		formState: { errors },
	} = useForm<FormValues>({ resolver: yupResolver(recoveryEmailSchema) })

	return (
		<div>
			<div className={wrapper()}>
				<Input
					placeholder='Placeholder'
					error={errors.email?.message}
					{...register('email')}
				/>
			</div>
		</div>
	)
}
