'use client'

import { useState } from 'react'

import useIsomorphicLayoutEffect from './useIsomorphicLayoutEffect'

export default function useIsSmallScreen(breakpoint = 1200) {
	const [isSmallScreen, setIsSmallScreen] = useState(
		window.innerWidth < breakpoint
	)

	useIsomorphicLayoutEffect(() => {
		function updateSize() {
			setIsSmallScreen(window.innerWidth < breakpoint)
		}

		updateSize()

		window.addEventListener('resize', updateSize)

		return () => window.removeEventListener('resize', updateSize)
	}, [breakpoint])

	return isSmallScreen
}
