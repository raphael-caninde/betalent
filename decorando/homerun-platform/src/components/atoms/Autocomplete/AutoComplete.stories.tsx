import React, { useState } from 'react'

import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { AutocompleteBase } from './index'

export default {
	title: 'Atoms/AutoComplete',
	component: AutocompleteBase,
} as ComponentMeta<typeof AutocompleteBase>

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

export const Solid: ComponentStory<typeof AutocompleteBase> = () => {
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	const [value, setValue] = useState({
		name: '',
	})

	return (
		<div>
			<div className={wrapper()}>
				<AutocompleteBase
					options={[
						{ value: 'value', name: 'label' },
						{ value: 'value2', name: 'label2' },
					]}
					onChange={undefined}
					name='name'
				/>
			</div>
		</div>
	)
}
