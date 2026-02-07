import React from 'react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'

import { store } from '@store'
import { ComponentMeta, ComponentStory } from '@storybook/react'

import NotebookIndex from './NotebookFolderShow'

export default {
	title: 'Page/NotebooksFolder',
	component: NotebookIndex,
	decorators: [
		(Story) => {
			return (
				<MemoryRouter>
					<Story />
				</MemoryRouter>
			)
		},
	],
} as ComponentMeta<typeof NotebookIndex>

export const Solid: ComponentStory<typeof NotebookIndex> = () => {
	return (
		<Provider store={store}>
			<NotebookIndex />
		</Provider>
	)
}
