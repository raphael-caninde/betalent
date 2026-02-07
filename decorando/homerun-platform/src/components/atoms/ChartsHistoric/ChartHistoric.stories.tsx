import React from 'react'
import { MemoryRouter } from 'react-router-dom'

import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { ChartsHistoric } from './index'

export default {
	title: 'Atoms/ChartsHistoric',
	component: ChartsHistoric,
	decorators: [
		(Story) => {
			return (
				<MemoryRouter>
					<Story />
				</MemoryRouter>
			)
		},
	],
} as ComponentMeta<typeof ChartsHistoric>

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

export const Solid: ComponentStory<typeof ChartsHistoric> = () => {
	return (
		<div>
			<div className={wrapper()}>
				<ChartsHistoric data={[{ correct: 4, date: '10/12', total: 10 }]} />
			</div>
		</div>
	)
}
