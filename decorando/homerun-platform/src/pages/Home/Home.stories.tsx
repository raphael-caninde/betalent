import React from 'react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'

import { store } from '@store'
import { ComponentMeta, ComponentStory } from '@storybook/react'
import { css } from '@styles/theme'

import HomeDash from './index'

export default {
	title: 'Page/Home',
	component: HomeDash,
	decorators: [
		(Story) => {
			return (
				<MemoryRouter>
					<Story />
				</MemoryRouter>
			)
		},
	],
} as ComponentMeta<typeof HomeDash>

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

export const Solid: ComponentStory<typeof HomeDash> = () => {
	return (
		<Provider store={store}>
			<div className={wrapper()}>
				<HomeDash />
			</div>
		</Provider>
	)
}
