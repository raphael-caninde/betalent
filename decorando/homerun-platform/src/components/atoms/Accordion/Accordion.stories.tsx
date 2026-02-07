import React from 'react'
import { MemoryRouter } from 'react-router-dom'

import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import AccordionList from './index'

export default {
	title: 'Atoms/Accordion',
	component: AccordionList,
	decorators: [
		(Story) => {
			return (
				<MemoryRouter>
					<Story />
				</MemoryRouter>
			)
		},
	],
} as ComponentMeta<typeof AccordionList>

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

export const Solid: ComponentStory<typeof AccordionList> = () => {
	return (
		<div>
			<div className={wrapper()}>
				<AccordionList
					id={0}
					index={0}
					discipline='discipline'
					matters={[
						{
							id: 1,
							name: 'materia',
							disciplineId: 10,
							submatters: [],
							questionCount: 1,
						},
					]}
					questionCount={0}
				/>
			</div>
		</div>
	)
}
