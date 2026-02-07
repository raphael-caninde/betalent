import React from 'react'
import { MemoryRouter } from 'react-router-dom'

import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { CardList } from './index'

export default {
	title: 'Atoms/CardList',
	component: CardList,
	decorators: [
		(Story) => {
			return (
				<MemoryRouter>
					<Story />
				</MemoryRouter>
			)
		},
	],
} as ComponentMeta<typeof CardList>

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

export const Solid: ComponentStory<typeof CardList> = () => {
	return (
		<div>
			<div className={wrapper()}>
				<CardList name='Nome' />
			</div>
		</div>
	)
}
