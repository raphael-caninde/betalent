import React from 'react'
import { NumberFormatValues, SourceInfo } from 'react-number-format'
import { MemoryRouter } from 'react-router-dom'

import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { NumberInput } from './index'

export default {
	title: 'Atoms/NumberInput',
	component: NumberInput,
	decorators: [
		(Story) => {
			return (
				<MemoryRouter>
					<Story />
				</MemoryRouter>
			)
		},
	],
} as ComponentMeta<typeof NumberInput>

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

export const Solid: ComponentStory<typeof NumberInput> = () => {
	return (
		<div>
			<div className={wrapper()}>
				<NumberInput
					// eslint-disable-next-line func-names
					onValueChange={function (
						// eslint-disable-next-line @typescript-eslint/no-unused-vars
						values: NumberFormatValues,
						// eslint-disable-next-line @typescript-eslint/no-unused-vars
						sourceInfo: SourceInfo
					): void {
						throw new Error('Function not implemented.')
					}}
				/>
			</div>
		</div>
	)
}
