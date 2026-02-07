import React from 'react'
import { Provider } from 'react-redux'

import { store } from '@store'
import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { RadioButton } from '.'

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

export default {
	title: 'Atoms/RadioButton',
	component: RadioButton,
} as ComponentMeta<typeof RadioButton>

export const Solid: ComponentStory<typeof RadioButton> = () => {
	return (
		<Provider store={store}>
			<div className={wrapper()}>
				<RadioButton checked={false} questionType={false} />
			</div>
		</Provider>
	)
}

export const SolidChecked: ComponentStory<typeof RadioButton> = () => {
	return (
		<Provider store={store}>
			<div className={wrapper()}>
				<RadioButton checked questionType={false} />
			</div>
		</Provider>
	)
}

export const SolidCorrectly: ComponentStory<typeof RadioButton> = () => {
	return (
		<Provider store={store}>
			<div className={wrapper()}>
				<RadioButton checked questionType={false} questionAnswer />
			</div>
		</Provider>
	)
}
export const SolidWrong: ComponentStory<typeof RadioButton> = () => {
	return (
		<Provider store={store}>
			<div className={wrapper()}>
				<RadioButton checked questionType={false} questionAnswer={false} />
			</div>
		</Provider>
	)
}
