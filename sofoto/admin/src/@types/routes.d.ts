import { BreadcrumbComponentType } from 'use-react-router-breadcrumbs'

export {}

declare global {
	interface RoutesType {
		name: string
		component: () => JSX.Element
		icon?: JSX.Element | string
		path: string
		layout: 'admin' | 'auth'
		hideInSidebar?: boolean
		breadcrumb?: string | BreadcrumbComponentType<string> | null
		roles: Array<UserRoles>
	}
}
