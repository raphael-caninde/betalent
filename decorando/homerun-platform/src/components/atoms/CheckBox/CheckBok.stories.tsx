import React from 'react'
import { MemoryRouter } from 'react-router-dom'

import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { CheckBox } from './index'

export default {
	title: 'Atoms/CheckBox',
	component: CheckBox,
	decorators: [
		(Story) => {
			return (
				<MemoryRouter>
					<Story />
				</MemoryRouter>
			)
		},
	],
} as ComponentMeta<typeof CheckBox>

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

export const Solid: ComponentStory<typeof CheckBox> = () => {
	return (
		<div>
			<div className={wrapper()}>
				<CheckBox label='Label' />
			</div>
		</div>
	)
}
