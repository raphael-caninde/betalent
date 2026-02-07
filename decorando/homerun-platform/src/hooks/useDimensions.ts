import { useEffect, useRef } from 'react'

export default function useDimensions(
	ref: React.MutableRefObject<null | HTMLElement>
) {
	const dimensions = useRef({ width: 0, height: 0 })

	useEffect(() => {
		dimensions.current.width = ref?.current?.offsetWidth || 0
		dimensions.current.height = ref?.current?.offsetHeight || 0
	}, [ref])

	return dimensions.current
}
