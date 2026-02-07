import React, { ReactNode } from 'react'
import { MemoryRouter } from 'react-router-dom'

import { Board24Regular, BookSearch24Regular } from '@fluentui/react-icons'
import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { MenuItem } from './index'

export default {
	title: 'Atoms/MenuItem',
	component: MenuItem,
	decorators: [
		(Story) => {
			return (
				<MemoryRouter>
					<Story />
				</MemoryRouter>
			)
		},
	],
} as ComponentMeta<typeof MenuItem>

const wrapper = css({
	display: 'flex',
	maxWidth: '277px',
	gap: '$4',
})

type menuOptionsProps = {
	id: string
	route: string
	name: string
	icon: ReactNode
}

const menuOptions: menuOptionsProps[] = [
	{
		id: '1',
		route: '/',
		name: 'Dashboard',
		icon: <Board24Regular />,
	},
	{
		id: '2',
		route: '/vade-mecum-de-questoes',
		name: 'Vade mecum de questões',
		icon: <BookSearch24Regular />,
	},
]

export const IconMenuClosedSelected: ComponentStory<typeof MenuItem> = () => {
	return (
		<div>
			<div className={wrapper()}>
				<MenuItem
					icon={menuOptions[0].icon}
					to={menuOptions[0].route}
					name={menuOptions[0].name}
					isOpened={false}
				/>
			</div>
		</div>
	)
}

export const IconMenuOpenSelected: ComponentStory<typeof MenuItem> = () => {
	return (
		<div>
			<div className={wrapper()}>
				<MenuItem
					icon={menuOptions[0].icon}
					to={menuOptions[0].route}
					name={menuOptions[0].name}
					isOpened
				/>
			</div>
		</div>
	)
}

export const IconMenuClosedUnselected: ComponentStory<typeof MenuItem> = () => {
	return (
		<div>
			<div className={wrapper()}>
				<MenuItem
					icon={menuOptions[1].icon}
					to={menuOptions[1].route}
					name={menuOptions[1].name}
					isOpened={false}
				/>
			</div>
		</div>
	)
}

export const IconMenuOpenUnselected: ComponentStory<typeof MenuItem> = () => {
	return (
		<div>
			<div className={wrapper()}>
				<MenuItem
					icon={menuOptions[1].icon}
					to={menuOptions[1].route}
					name={menuOptions[1].name}
					isOpened
				/>
			</div>
		</div>
	)
}
