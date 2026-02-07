import React from 'react'
import { Provider } from 'react-redux'

import { store } from '@store'
import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { QuestionHistoric } from './index'

export default {
	title: 'Atoms/QuestionHistoric',
	component: QuestionHistoric,
} as ComponentMeta<typeof QuestionHistoric>

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

export const Solid: ComponentStory<typeof QuestionHistoric> = () => {
	return (
		<Provider store={store}>
			<div className={wrapper()}>
				<QuestionHistoric id={1} />
			</div>
		</Provider>
	)
}
