import React from 'react'
import { useForm } from 'react-hook-form'

import { yupResolver } from '@hookform/resolvers/yup'
import { recoveryEmailSchema } from '@schemas/auth/login.schema'
import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { Tags } from './index'

export default {
	title: 'Atoms/InputBase',
	component: Tags,
} as ComponentMeta<typeof Tags>

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

type FormValues = {
	email: string
}

export const Solid: ComponentStory<typeof Tags> = () => {
	const {
		register,
		formState: { errors },
	} = useForm<FormValues>({ resolver: yupResolver(recoveryEmailSchema) })

	return (
		<div>
			<div className={wrapper()}>
				<Tags
					error={errors.email?.message}
					{...register('email')}
					options={[
						{ value: 'value', label: 'label' },
						{ value: 'value2', label: 'label2' },
					]}
				/>
			</div>
		</div>
	)
}
