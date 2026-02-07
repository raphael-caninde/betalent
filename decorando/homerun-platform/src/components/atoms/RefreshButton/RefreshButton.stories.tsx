import React from 'react'

import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { RefreshButton } from '.'

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

export default {
	title: 'Atoms/RefreshButton',
	component: RefreshButton,
} as ComponentMeta<typeof RefreshButton>

export const Solid: ComponentStory<typeof RefreshButton> = () => {
	return (
		<div>
			<div className={wrapper()}>
				<RefreshButton>Atualizar</RefreshButton>
			</div>
		</div>
	)
}
