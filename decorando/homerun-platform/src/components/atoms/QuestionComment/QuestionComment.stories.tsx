import React from 'react'
import { Provider } from 'react-redux'

import { store } from '@store'
import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { QuestionComment } from './index'

export default {
	title: 'Atoms/QuestionComment',
	component: QuestionComment,
} as ComponentMeta<typeof QuestionComment>

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

export const Solid: ComponentStory<typeof QuestionComment> = () => {
	return (
		<Provider store={store}>
			<div className={wrapper()}>
				<QuestionComment id={1} />
			</div>
		</Provider>
	)
}
