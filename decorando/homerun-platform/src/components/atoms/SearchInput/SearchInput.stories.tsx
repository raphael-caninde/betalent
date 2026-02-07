import React from 'react'
import { MemoryRouter } from 'react-router-dom'

import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import SearchInput from './index'

export default {
	title: 'Atoms/SearchInput',
	component: SearchInput,
	decorators: [
		(Story) => {
			return (
				<MemoryRouter>
					<Story />
				</MemoryRouter>
			)
		},
	],
} as ComponentMeta<typeof SearchInput>

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

export const Solid: ComponentStory<typeof SearchInput> = () => {
	return (
		<div>
			<div className={wrapper()}>
				<SearchInput />
			</div>
		</div>
	)
}
