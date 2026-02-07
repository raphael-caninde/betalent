import { useState } from 'react'

import useIsomorphicLayoutEffect from './useIsomorphicLayoutEffect'

export default function useIsSmallScreen(breakpoint: number) {
	const [isSmallScreen, setIsSmallScreen] = useState<boolean>()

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
