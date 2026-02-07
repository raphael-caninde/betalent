import React from 'react'
import { MemoryRouter } from 'react-router-dom'

import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { Loader } from './index'

export default {
	title: 'Atoms/Loader',
	component: Loader,
	decorators: [
		(Story) => {
			return (
				<MemoryRouter>
					<Story />
				</MemoryRouter>
			)
		},
	],
} as ComponentMeta<typeof Loader>

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

export const Solid: ComponentStory<typeof Loader> = () => {
	return (
		<div>
			<div className={wrapper()}>
				<Loader />
			</div>
		</div>
	)
}
