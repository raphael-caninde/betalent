import dayjs from 'dayjs'

export function calculateNextBusinessDay(
	initialDate: dayjs.Dayjs,
	businessDays: number
) {
	let currentDate = initialDate
	let daysCounted = 0

	while (daysCounted < businessDays) {
		currentDate = currentDate.add(1, 'day')
		if (currentDate.day() >= 1 && currentDate.day() <= 5) {
			daysCounted++
		}
	}

	return currentDate
}
