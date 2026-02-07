import React from 'react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'

import { store } from '@store'
import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import HeaderBase from './index'

export default {
	title: 'Molecules/Header',
	component: HeaderBase,
	decorators: [
		(Story) => {
			return (
				<MemoryRouter>
					<Story />
				</MemoryRouter>
			)
		},
	],
} as ComponentMeta<typeof HeaderBase>

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

export const Header: ComponentStory<typeof HeaderBase> = () => {
	return (
		<Provider store={store}>
			<div className={wrapper()}>
				<HeaderBase />
			</div>
		</Provider>
	)
}
