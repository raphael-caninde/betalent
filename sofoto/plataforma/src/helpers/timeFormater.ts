export const timeStartAndEnd = (start: string, end: string) => {
	const sliceStart = start.split(':')
	const sliceEnd = end.split(':')
	const formatedStart = `${sliceStart[0]}:${sliceStart[1]}`
	const formatedEnd = `${sliceEnd[0]}:${sliceEnd[1]}`

	return `${formatedStart} até ${formatedEnd}`
}
