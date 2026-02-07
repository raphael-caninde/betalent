import { useCallback, useEffect, useMemo } from 'react'

import { navigationCreators } from '@/store/ducks/navigation'
import { useAppDispatch, useAppSelector } from '@/store/hooks'

interface UseAddNavigationNameProps {
	name?: string
	path: string
}

export default function useAddNavigationName(
	props?: UseAddNavigationNameProps
) {
	const { pagesName } = useAppSelector((state) => state.navigation)
	const dispatch = useAppDispatch()

	const execute = useCallback(
		({ name, path }: UseAddNavigationNameProps) => {
			if (!name) {
				dispatch(
					navigationCreators.set({
						loading: true,
					})
				)

				return
			}

			if (pagesName.some((page) => page.name === name && page.path === path)) {
				dispatch(
					navigationCreators.set({
						loading: false,
					})
				)

				return
			}

			dispatch(
				navigationCreators.add({
					route: { name, path },
					loading: false,
				})
			)
		},
		[dispatch, pagesName]
	)

	const memoProps = useMemo(() => props, [props])

	useEffect(() => {
		if (memoProps && memoProps.name) {
			execute(memoProps)
		}
	}, [memoProps, execute])

	return { execute }
}
