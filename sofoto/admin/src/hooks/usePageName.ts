import { useLocation } from 'react-router-dom'

import routes from '@/router/routes'

export default function usePageName() {
	const location = useLocation()

	const currentRoutePage = routes.find(({ path }) => {
		return location.pathname.includes(path.split('/').filter(Boolean)[0])
	})

	return currentRoutePage?.name
}
