import React from 'react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'

import { store } from '@store'
import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { QuestionSimulateResult } from './index'

export default {
	title: 'Molecules/QuestionSimulateResult',
	component: QuestionSimulateResult,
	decorators: [
		(Story) => {
			return (
				<MemoryRouter>
					<Story />
				</MemoryRouter>
			)
		},
	],
} as ComponentMeta<typeof QuestionSimulateResult>

const wrapper = css({
	background: '$neutral50',
})

export const QuestionStory: ComponentStory<
	typeof QuestionSimulateResult
> = () => {
	return (
		<Provider store={store}>
			<div className={wrapper()}>
				<QuestionSimulateResult
					value={{
						id: 29,
						title: '[Art. 1º, CC] CESPE 2012 - Auxiliar Judiciário (TJ-AL)',
						description:
							'<p style="text-align:justify"><span style="font-size:14px">Com exce&ccedil;&atilde;o dos absolutamente incapazes, toda pessoa &eacute; capaz de direitos e deveres na ordem civil.</span></p>\r\n',
						answerResponse:
							'Art. 1º  **Toda pessoa é capaz de direitos e deveres na ordem civil.**  ',
						answerHtml:
							'<p style="text-align:justify"><span style="color:#ff0000"><span style="font-size:14px"><strong>Gabarito: Falso</strong></span></span></p>\r\n\r\n<p style="text-align:justify"><span style="font-size:14px">Art. 1&ordm;&nbsp;&nbsp;<strong><span style="color:#ff0000">Toda pessoa&nbsp;</span>&eacute; capaz de direitos e deveres na ordem civil.</strong>&nbsp;</span></p>\r\n',
						isTrue: 0,
						isCorrect: false,
						clientResponse: 1,
					}}
				/>
			</div>
		</Provider>
	)
}
