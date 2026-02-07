import React from 'react'
import { Provider } from 'react-redux'

import { store } from '@store'
import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { QuestionStatistics } from './index'

export default {
	title: 'Atoms/QuestionStatistics',
	component: QuestionStatistics,
} as ComponentMeta<typeof QuestionStatistics>

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

export const Solid: ComponentStory<typeof QuestionStatistics> = () => {
	return (
		<Provider store={store}>
			<div className={wrapper()}>
				<QuestionStatistics id={1} />
			</div>
		</Provider>
	)
}
