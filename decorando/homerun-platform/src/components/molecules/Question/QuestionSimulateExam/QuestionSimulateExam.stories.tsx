import React from 'react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'

import { store } from '@store'
import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { QuestionSimulateExam } from './index'

export default {
	title: 'Molecules/QuestionSimulateExam',
	component: QuestionSimulateExam,
	decorators: [
		(Story) => {
			return (
				<MemoryRouter>
					<Story />
				</MemoryRouter>
			)
		},
	],
} as ComponentMeta<typeof QuestionSimulateExam>

const wrapper = css({
	background: '$neutral50',
})

export const QuestionStory: ComponentStory<
	typeof QuestionSimulateExam
> = () => {
	return (
		<Provider store={store}>
			<div className={wrapper()}>
				<QuestionSimulateExam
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
