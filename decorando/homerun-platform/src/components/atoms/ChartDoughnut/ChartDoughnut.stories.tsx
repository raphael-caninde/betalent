import React from 'react'
import { MemoryRouter } from 'react-router-dom'

import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { ChartDoughnut } from './index'

export default {
	title: 'Atoms/ChartDoughnut',
	component: ChartDoughnut,
	decorators: [
		(Story) => {
			return (
				<MemoryRouter>
					<Story />
				</MemoryRouter>
			)
		},
	],
} as ComponentMeta<typeof ChartDoughnut>

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

export const Solid: ComponentStory<typeof ChartDoughnut> = () => {
	return (
		<div>
			<div className={wrapper()}>
				<ChartDoughnut hits={12} errors={5} />
			</div>
		</div>
	)
}
