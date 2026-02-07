import React from 'react'

import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { FilterButton } from '.'

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

export default {
	title: 'Atoms/FilterButton',
	component: FilterButton,
} as ComponentMeta<typeof FilterButton>

export const Solid: ComponentStory<typeof FilterButton> = () => {
	return (
		<div>
			<div className={wrapper()}>
				<FilterButton>Filter</FilterButton>
			</div>
		</div>
	)
}

export const SolidActive: ComponentStory<typeof FilterButton> = () => {
	return (
		<div>
			<div className={wrapper()}>
				<FilterButton activeFilter>Filter</FilterButton>
			</div>
		</div>
	)
}
