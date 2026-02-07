import React from 'react'
import { MemoryRouter } from 'react-router-dom'

import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { CardStats } from './index'

export default {
	title: 'Atoms/CardStats',
	component: CardStats,
	decorators: [
		(Story) => {
			return (
				<MemoryRouter>
					<Story />
				</MemoryRouter>
			)
		},
	],
} as ComponentMeta<typeof CardStats>

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

export const Solid: ComponentStory<typeof CardStats> = () => {
	return (
		<div>
			<div className={wrapper()}>
				<CardStats value='10.5' desc='valor desc' />
			</div>
		</div>
	)
}
