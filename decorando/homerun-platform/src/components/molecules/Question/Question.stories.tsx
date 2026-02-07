import React from 'react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'

import { store } from '@store'
import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { Question } from './index'

export default {
	title: 'Molecules/Question',
	component: Question,
	decorators: [
		(Story) => {
			return (
				<MemoryRouter>
					<Story />
				</MemoryRouter>
			)
		},
	],
} as ComponentMeta<typeof Question>

const wrapper = css({
	background: '$neutral50',
})

export const QuestionStory: ComponentStory<typeof Question> = () => {
	return (
		<Provider store={store}>
			<div className={wrapper()}>
				<Question
					value={{
						id: 18,
						title:
							'[Art. 9º, Lei 6.015/73] IESES 2018 - Tabelião / Oficial de Registros - Remoção (TJ-CE)',
						description:
							'<p><span style="font-size:14px">O registro lavrado fora das horas regulamentares ou em dias em que n&atilde;o houver expediente ser&aacute; anul&aacute;vel.</span></p>\r\n',
						commentsCount: 0,
						remindersCount: 0,
						incorrectCount: 7,
						correctCount: 7,
						lastResponseIncorrect: 1,
					}}
				/>
			</div>
		</Provider>
	)
}
