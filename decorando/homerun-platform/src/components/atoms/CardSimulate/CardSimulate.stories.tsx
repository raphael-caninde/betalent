import React from 'react'
import { MemoryRouter } from 'react-router-dom'

import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { CardSimulate } from './index'

export default {
	title: 'Atoms/CardList',
	component: CardSimulate,
	decorators: [
		(Story) => {
			return (
				<MemoryRouter>
					<Story />
				</MemoryRouter>
			)
		},
	],
} as ComponentMeta<typeof CardSimulate>

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

export const Solid: ComponentStory<typeof CardSimulate> = () => {
	return (
		<div>
			<div className={wrapper()}>
				<CardSimulate name='Nome' questionNumber={0} rating={0} />
			</div>
		</div>
	)
}
