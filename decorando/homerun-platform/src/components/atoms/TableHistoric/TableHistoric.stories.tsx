import React from 'react'
import { MemoryRouter } from 'react-router-dom'

import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { TableHistoric } from './index'

export default {
	title: 'Atoms/TableHistoric',
	component: TableHistoric,
	decorators: [
		(Story) => {
			return (
				<MemoryRouter>
					<Story />
				</MemoryRouter>
			)
		},
	],
} as ComponentMeta<typeof TableHistoric>

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

export const Solid: ComponentStory<typeof TableHistoric> = () => {
	return (
		<div>
			<div className={wrapper()}>
				<TableHistoric
					data={[
						{
							name: 'Name',
							week: 'Semana',
							date: '12/12/12',
							value: '12.2',
							time: '00:00',
						},
						{
							name: 'Name',
							week: 'Semana2',
							date: '13/12/12',
							value: '12.2',
							time: '00:00',
						},
					]}
				/>
			</div>
		</div>
	)
}
