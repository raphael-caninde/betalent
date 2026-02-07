import React from 'react'

import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { Button } from './index'

export default {
	title: 'Atoms/Button',
	component: Button,
} as ComponentMeta<typeof Button>

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

export const Solid: ComponentStory<typeof Button> = () => {
	return (
		<div>
			<div>
				<div className={wrapper()}>
					<Button color='primary'>Primary</Button>
					<Button color='secondary'>Secondary</Button>
					<Button disabled>Disabled</Button>
					<Button color='danger'>Danger</Button>
				</div>
			</div>
		</div>
	)
}

export const Outlined: ComponentStory<typeof Button> = () => {
	return (
		<div>
			<div className={wrapper()}>
				<Button outlined color='primary'>
					Primary
				</Button>
				<Button outlined color='secondary'>
					Secondary
				</Button>
				<Button outlined disabled>
					Disabled
				</Button>
				<Button outlined color='danger'>
					Danger
				</Button>
			</div>
		</div>
	)
}
