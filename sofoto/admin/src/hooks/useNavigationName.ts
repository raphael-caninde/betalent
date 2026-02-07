import { useLocation } from 'react-router-dom'

import { getNavigationName } from '@/helpers'
import { useAppSelector } from '@/store/hooks'

export default function useNavigationName() {
	const location = useLocation()
	const { navigation } = useAppSelector((state) => state)

	return getNavigationName({
		pages: navigation.pagesName,
		path: location.pathname,
	})
}
