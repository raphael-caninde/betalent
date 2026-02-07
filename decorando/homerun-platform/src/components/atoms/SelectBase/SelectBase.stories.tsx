import React from 'react'
import { useForm } from 'react-hook-form'

import { yupResolver } from '@hookform/resolvers/yup'
import { recoveryEmailSchema } from '@schemas/auth/login.schema'
import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { SelectBase } from './index'

export default {
	title: 'Atoms/InputBase',
	component: SelectBase,
} as ComponentMeta<typeof SelectBase>

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

type FormValues = {
	email: string
}

export const Solid: ComponentStory<typeof SelectBase> = () => {
	const {
		register,
		formState: { errors },
	} = useForm<FormValues>({ resolver: yupResolver(recoveryEmailSchema) })

	return (
		<div>
			<div className={wrapper()}>
				<SelectBase
					error={errors.email?.message}
					{...register('email')}
					options={[
						{ value: 'value', label: 'label' },
						{ value: 'value2', label: 'label2' },
					]}
					onChange={undefined}
				/>
			</div>
		</div>
	)
}
