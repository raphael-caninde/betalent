import React from 'react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'

import { FilterStateProps } from '@hooks/useQuestion'
import { store } from '@store'
import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { MenuQuestionsMobile } from './index'

export default {
	title: 'Atoms/MenuQuestionsMobile',
	component: MenuQuestionsMobile,
	decorators: [
		(Story) => {
			return (
				<MemoryRouter>
					<Story />
				</MemoryRouter>
			)
		},
	],
} as ComponentMeta<typeof MenuQuestionsMobile>

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

export const Solid: ComponentStory<typeof MenuQuestionsMobile> = () => {
	return (
		<Provider store={store}>
			<div className={wrapper()}>
				<MenuQuestionsMobile
					questions={[]}
					// eslint-disable-next-line func-names
					setFilter={function (
						// eslint-disable-next-line @typescript-eslint/no-unused-vars
						value: React.SetStateAction<FilterStateProps>
					): void {
						throw new Error('Function not implemented.')
					}}
					values={{
						filterSaved: {
							value: undefined,
							name: undefined,
							id: undefined,
						},
						disciplines: [],
						materId: [],
						subMaterId: [],
						year: [],
						office: [],
						juries: [],
						institutions: [],
						comment: '',
						quest: '',
						mode: '',
						readingMode: {
							value: undefined,
							label: undefined,
							id: undefined,
						},
						QuestionsSolve: {
							value: undefined,
							label: undefined,
							id: undefined,
						},
					}}
				/>
			</div>
		</Provider>
	)
}
