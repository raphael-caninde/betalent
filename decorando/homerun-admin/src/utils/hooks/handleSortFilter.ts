export default function handleSortFilter(
	value: 'asc' | 'desc' | undefined | '',
	setFilter: CallableFunction
) {
	if (value === 'asc') {
		setFilter('desc')

		return { reset: false }
	}

	if (value === 'desc') {
		setFilter('')

		return { reset: true }
	}

	setFilter('asc')

	return { reset: false }
}
