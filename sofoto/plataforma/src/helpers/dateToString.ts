import dayjs from 'dayjs'

export const dateToString = (value: string) => {
	return dayjs(value).format('DD/MM/YYYY')
}

export const dateToStringURL = (value: string) => {
	return dayjs(value).format('DD-MM-YYYY')
}
