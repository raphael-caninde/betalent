import React from 'react'
import { Provider } from 'react-redux'

import { store } from '@store'
import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { QuestionNotebook } from './index'

export default {
	title: 'Atoms/QuestionComment',
	component: QuestionNotebook,
} as ComponentMeta<typeof QuestionNotebook>

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

export const Solid: ComponentStory<typeof QuestionNotebook> = () => {
	return (
		<Provider store={store}>
			<div className={wrapper()}>
				<QuestionNotebook id={1} />
			</div>
		</Provider>
	)
}
