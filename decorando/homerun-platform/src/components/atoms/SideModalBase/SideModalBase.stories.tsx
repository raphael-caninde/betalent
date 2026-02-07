import React from 'react'
import { MemoryRouter } from 'react-router-dom'

import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { SideModalBase } from './index'

export default {
	title: 'Atoms/SideModalBase',
	component: SideModalBase,
	decorators: [
		(Story) => {
			return (
				<MemoryRouter>
					<Story />
				</MemoryRouter>
			)
		},
	],
} as ComponentMeta<typeof SideModalBase>

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

export const Solid: ComponentStory<typeof SideModalBase> = () => {
	return (
		<div>
			<div className={wrapper()}>
				<SideModalBase
					open
					name='Name'
					// eslint-disable-next-line func-names, @typescript-eslint/no-unused-vars
					setOpen={function (value: React.SetStateAction<boolean>): void {
						throw new Error('Function not implemented.')
					}}
				>
					<div>teste</div>
				</SideModalBase>
			</div>
		</div>
	)
}
