import React from 'react'
import { MemoryRouter } from 'react-router-dom'

import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { BreadCrumb } from './index'

export default {
	title: 'Atoms/BreadCrumb',
	component: BreadCrumb,
	decorators: [
		(Story) => {
			return (
				<MemoryRouter>
					<Story />
				</MemoryRouter>
			)
		},
	],
} as ComponentMeta<typeof BreadCrumb>

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

export const Solid: ComponentStory<typeof BreadCrumb> = () => {
	return (
		<div>
			<div className={wrapper()}>
				<BreadCrumb
					locations={[
						{ name: 'Filtros salvos', link: '/filtros-salvos' },
						{ name: `Pasta tal`, link: '' },
					]}
				/>
			</div>
		</div>
	)
}
