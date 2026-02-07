import { BreadcrumbsRoute } from 'use-react-router-breadcrumbs'

declare global {
	export type CustomBreadcrumbsRoute = BreadcrumbsRoute<string> & {
		name: string
	}
}
