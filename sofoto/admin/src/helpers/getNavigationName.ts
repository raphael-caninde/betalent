import { NavigationState } from '@/store/ducks/navigation'

interface GetNavigationNameProps {
	pages: NavigationState['pagesName']
	path: string
}

export default function getNavigationName({
	pages,
	path,
}: GetNavigationNameProps) {
	return pages.find(({ path: _path }) => _path === path)?.name
}
