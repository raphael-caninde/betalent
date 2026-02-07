import { useLayoutEffect, useState } from 'react'

export default function useIsSmallScreen() {
	const [isSmallScreen, setIsSmallScreen] = useState(false)

	function updateSize() {
		setIsSmallScreen(window.innerWidth < 1200)
	}

	useLayoutEffect(() => {
		updateSize()

		window.addEventListener('resize', updateSize)

		return () => window.removeEventListener('resize', updateSize)
	}, [])

	return isSmallScreen
}
