import React from 'react'
import { Provider } from 'react-redux'

import { store } from '@store'
import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { ModalBase } from './index'

export default {
	title: 'Atoms/ModalBase',
	component: ModalBase,
} as ComponentMeta<typeof ModalBase>

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

export const Solid: ComponentStory<typeof ModalBase> = () => {
	return (
		<Provider store={store}>
			<div className={wrapper()}>
				<ModalBase title='Title' open>
					<>Description</>
				</ModalBase>
			</div>
		</Provider>
	)
}
