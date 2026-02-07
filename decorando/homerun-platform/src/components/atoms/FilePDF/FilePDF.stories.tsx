import React from 'react'
import { MemoryRouter } from 'react-router-dom'

import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { FilePDF } from './index'

export default {
	title: 'Atoms/FilePDF',
	component: FilePDF,
	decorators: [
		(Story) => {
			return (
				<MemoryRouter>
					<Story />
				</MemoryRouter>
			)
		},
	],
} as ComponentMeta<typeof FilePDF>

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

export const Solid: ComponentStory<typeof FilePDF> = () => {
	return (
		<div>
			<div className={wrapper()}>
				<FilePDF
					id={0}
					library_id={0}
					file='File'
					name='Nome'
					url='url'
					downloaded={false}
				/>
				<FilePDF
					id={0}
					library_id={0}
					file='File'
					name='Nome'
					url='url'
					downloaded
				/>
			</div>
		</div>
	)
}
