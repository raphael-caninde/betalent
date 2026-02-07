import dayjs from 'dayjs'

export const checkIf30DaysPassed = (dateString: string) => {
	const dataFornecida = dayjs(dateString).format('YYYY-MM-DD')
	const dataAtual = dayjs()

	const diffEmDias = dataAtual.diff(dataFornecida, 'day')
	return diffEmDias >= 30
}

export const checkIf60DaysPassed = (dateString: string) => {
	const dataFornecida = dayjs(dateString).format('YYYY-MM-DD')
	const dataAtual = dayjs()

	const diffEmDias = dataAtual.diff(dataFornecida, 'day')
	return diffEmDias >= 60
}
