import { JSX } from 'react'

export type Routes = Array<{
	path: string
	element: React.LazyExoticComponent<() => JSX.Element> | (() => JSX.Element)
	isPrivate: boolean
	exact?: boolean
}>
