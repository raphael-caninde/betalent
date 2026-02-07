import React from 'react'
import { Provider } from 'react-redux'

import { store } from '@store'
import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { QuestionReminder } from './index'

export default {
	title: 'Atoms/QuestionComment',
	component: QuestionReminder,
} as ComponentMeta<typeof QuestionReminder>

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

export const Solid: ComponentStory<typeof QuestionReminder> = () => {
	return (
		<Provider store={store}>
			<div className={wrapper()}>
				<QuestionReminder id={1} />
			</div>
		</Provider>
	)
}
