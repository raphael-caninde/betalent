import React from 'react'
import { MemoryRouter } from 'react-router-dom'

import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { Stopwatch } from './index'

export default {
	title: 'Atoms/Stopwatch',
	component: Stopwatch,
	decorators: [
		(Story) => {
			return (
				<MemoryRouter>
					<Story />
				</MemoryRouter>
			)
		},
	],
} as ComponentMeta<typeof Stopwatch>

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

export const Solid: ComponentStory<typeof Stopwatch> = () => {
	return (
		<div>
			<div className={wrapper()}>
				<Stopwatch />
			</div>
		</div>
	)
}
