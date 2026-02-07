import React from 'react'

import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { ClearButton } from '.'

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

export default {
	title: 'Atoms/ClearButton',
	component: ClearButton,
} as ComponentMeta<typeof ClearButton>

export const Solid: ComponentStory<typeof ClearButton> = () => {
	return (
		<div>
			<div className={wrapper()}>
				<ClearButton>Atualizar</ClearButton>
			</div>
		</div>
	)
}
