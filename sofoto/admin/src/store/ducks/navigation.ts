import { PayloadAction, createSlice } from '@reduxjs/toolkit'

type Route = { path: string; name: string }

export interface NavigationState {
	loading: boolean
	pagesName: Array<Route>
}

const initialState: NavigationState = {
	loading: false,
	pagesName: [],
}

export const navigationSlice = createSlice({
	name: 'navigation',
	initialState,
	reducers: {
		set: (
			state,
			{ payload: { loading } }: PayloadAction<{ loading: boolean | undefined }>
		) => {
			state.loading = typeof loading === 'boolean' ? loading : state.loading
		},
		add: (
			state,
			{
				payload: { route, loading },
			}: PayloadAction<{ route: Route; loading?: boolean }>
		) => {
			state.loading = typeof loading === 'boolean' ? loading : state.loading

			const getCurrent = (page: Route) => page.path === route.path

			const alreadyExists = state.pagesName.some(getCurrent)

			if (alreadyExists) {
				const index = state.pagesName.findIndex(getCurrent)

				const pages = [...state.pagesName]

				pages[index] = route

				state.pagesName = pages

				return
			}

			const pages = [...state.pagesName, route]

			state.pagesName = pages
		},
		remove: (state, { payload }: PayloadAction<Route>) => {
			const alreadyExists = state.pagesName.some(
				(page) => page.path === payload.path
			)

			if (!alreadyExists) return

			const pages = [...state.pagesName].filter(
				(page) => page.path !== payload.path
			)

			state.pagesName = pages
		},

		replace: (
			state,
			{
				payload: { oldRoute, newRoute, loading },
			}: PayloadAction<{ oldRoute: Route; newRoute: Route; loading?: boolean }>
		) => {
			const pages = state.pagesName.map((page) => {
				if (page.path === oldRoute.path) {
					return newRoute
				}

				return page
			})

			state.pagesName = pages
			state.loading = typeof loading === 'boolean' ? loading : state.loading
		},
	},
})

export const navigationCreators = navigationSlice.actions

export const navigationReducer = navigationSlice.reducer
