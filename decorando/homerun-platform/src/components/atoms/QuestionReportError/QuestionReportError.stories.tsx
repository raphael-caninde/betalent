import React from 'react'
import { Provider } from 'react-redux'

import { store } from '@store'
import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { QuestionReportError } from './index'

export default {
	title: 'Atoms/QuestionReportError',
	component: QuestionReportError,
} as ComponentMeta<typeof QuestionReportError>

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

export const Solid: ComponentStory<typeof QuestionReportError> = () => {
	return (
		<Provider store={store}>
			<div className={wrapper()}>
				<QuestionReportError id={1} />
			</div>
		</Provider>
	)
}
