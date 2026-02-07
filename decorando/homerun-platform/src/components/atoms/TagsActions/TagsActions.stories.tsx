import React from 'react'

import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { TagsActions } from './index'

export default {
	title: 'Atoms/InputBase',
	component: TagsActions,
} as ComponentMeta<typeof TagsActions>

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

export const Solid: ComponentStory<typeof TagsActions> = () => {
	return (
		<div>
			<div className={wrapper()}>
				<TagsActions
					title='Assunto'
					name='materId'
					onClose={() => undefined}
					options={[
						{ value: 'value', name: 'label' },
						{ value: 'value2', name: 'label2' },
					]}
				/>
			</div>
		</div>
	)
}
