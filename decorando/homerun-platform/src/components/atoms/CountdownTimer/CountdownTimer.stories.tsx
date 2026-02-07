import React from 'react'
import { MemoryRouter } from 'react-router-dom'

import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { CountdownTimer } from './index'

export default {
	title: 'Atoms/CountdownTimer',
	component: CountdownTimer,
	decorators: [
		(Story) => {
			return (
				<MemoryRouter>
					<Story />
				</MemoryRouter>
			)
		},
	],
} as ComponentMeta<typeof CountdownTimer>

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

export const Solid: ComponentStory<typeof CountdownTimer> = () => {
	return (
		<div>
			<div className={wrapper()}>
				<CountdownTimer duration={10} />
			</div>
		</div>
	)
}
