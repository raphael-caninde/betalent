import React from 'react'

import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css, dark, light } from '@styles/theme'

import { Avatar } from './index'

export default {
	title: 'Atoms/Avatar',
	component: Avatar,
} as ComponentMeta<typeof Avatar>

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

export const Solid: ComponentStory<typeof Avatar> = () => {
	return (
		<div>
			<div className={light}>
				<div className={wrapper()}>
					<Avatar src='' alt='avatar' name='Kaller' />
				</div>
			</div>
			<div className={dark}>
				<div className={wrapper({ css: { marginTop: '$4' } })}>
					<Avatar src='' alt='avatar' name='Kaller' />
				</div>
			</div>
		</div>
	)
}
