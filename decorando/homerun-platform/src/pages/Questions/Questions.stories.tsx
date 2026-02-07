import React from 'react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'

import { store } from '@store'
import { ComponentMeta, ComponentStory } from '@storybook/react'
import { css } from '@styles/theme'

import Questions from './index'

export default {
	title: 'Page/Questions',
	component: Questions,
	decorators: [
		(Story) => {
			return (
				<MemoryRouter>
					<Story />
				</MemoryRouter>
			)
		},
	],
} as ComponentMeta<typeof Questions>

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

export const Solid: ComponentStory<typeof Questions> = () => {
	return (
		<Provider store={store}>
			<div className={wrapper()}>
				<Questions />
			</div>
		</Provider>
	)
}
