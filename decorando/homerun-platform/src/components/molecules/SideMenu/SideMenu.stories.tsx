import React from 'react'
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router-dom'

import { MenuItem } from '@components/atoms'
import {
	Board24Regular,
	Book24Regular,
	BookGlobe24Regular,
	Bookmark24Regular,
	BookSearch24Regular,
	Notebook24Regular,
	People24Regular,
	Premium24Regular,
	TasksApp24Regular,
	Trophy24Regular,
} from '@fluentui/react-icons'
import { ComponentStory, ComponentMeta } from '@storybook/react'
import { css } from '@styles/theme'

import { sideMenuStyles } from './styles'

const { SideMenu: SideMenuStitches } = sideMenuStyles

const wrapper = css({
	display: 'flex',
	gap: '$4',
})

export default {
	title: 'Molecules/SideMenu',
	component: SideMenuStitches,
	decorators: [
		(Story) => {
			return (
				<MemoryRouter>
					<Story />
				</MemoryRouter>
			)
		},
	],
} as ComponentMeta<typeof SideMenuStitches>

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
	{ id: '3', route: '/cadernos', name: 'Cadernos', icon: <Book24Regular /> },
	{
		id: '4',
		route: '/simulados',
		name: 'Simulados',
		icon: <TasksApp24Regular />,
	},
	{
		id: '5',
		route: '/disciplinas',
		name: 'Disciplinas',
		icon: <Notebook24Regular />,
	},
	{ id: '6', route: '/rankings', name: 'Rankings', icon: <Trophy24Regular /> },
	{
		id: '7',
		route: '/filtros-salvos',
		name: 'Filtros salvos',
		icon: <Bookmark24Regular />,
	},
	{ id: '8', route: '/cursos', name: 'Cursos', icon: <BookGlobe24Regular /> },
	{
		id: '9',
		route: '/comunidade',
		name: 'Comunidade',
		icon: <People24Regular />,
	},
	{ id: '10', route: '/planos', name: 'Planos', icon: <Premium24Regular /> },
]

export const SideMenuClosed: ComponentStory<typeof SideMenuStitches> = () => {
	return (
		<div>
			<div className={wrapper()}>
				<SideMenuStitches isOpened={false}>
					{menuOptions.map(({ id, route, icon, name }) => (
						<MenuItem
							key={id}
							to={route}
							icon={icon}
							name={name}
							isOpened={false}
						/>
					))}
				</SideMenuStitches>
			</div>
		</div>
	)
}

export const SideMenuOpened: ComponentStory<typeof SideMenuStitches> = () => {
	return (
		<div>
			<div className={wrapper()}>
				<SideMenuStitches isOpened>
					{menuOptions.map(({ id, route, icon, name }) => (
						<MenuItem key={id} to={route} icon={icon} name={name} isOpened />
					))}
				</SideMenuStitches>
			</div>
		</div>
	)
}
