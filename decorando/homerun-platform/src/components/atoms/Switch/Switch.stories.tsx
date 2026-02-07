import React, { useState } from 'react'
import { MemoryRouter } from 'react-router-dom'

import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { SwitchBase } from './index'

export default {
	title: 'Atoms/Switch',
	component: SwitchBase,
	decorators: [
		(Story) => {
			return (
				<MemoryRouter>
					<Story />
				</MemoryRouter>
			)
		},
	],
} as ComponentMeta<typeof SwitchBase>

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

export const Solid: ComponentStory<typeof SwitchBase> = () => {
	const [enable, setEnabled] = useState<boolean>(false)

	return (
		<div>
			<div className={wrapper()}>
				<SwitchBase enabled={enable} setEnabled={setEnabled} />
			</div>
		</div>
	)
}
