import React from 'react'
import { MemoryRouter } from 'react-router-dom'

import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { CardCourse } from './index'

export default {
	title: 'Atoms/CardCourse',
	component: CardCourse,
	decorators: [
		(Story) => {
			return (
				<MemoryRouter>
					<Story />
				</MemoryRouter>
			)
		},
	],
} as ComponentMeta<typeof CardCourse>

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

const data = [
	{
		id: 1,
		image: 'https://via.placeholder.com/350X213',
		title: 'Reta final',
		info: 'Informações sobre o reta final lorem ipusim sit amet dolor lorem ipusim sit amet dolor lorem ipusim sit amet dolor lorem ipusim sit amet dolor lorem ipusim sit amet dolor',
	},
]

export const Solid: ComponentStory<typeof CardCourse> = () => {
	return (
		<div className={wrapper()}>
			<CardCourse image={data[0].image} title='Title' />
		</div>
	)
}
