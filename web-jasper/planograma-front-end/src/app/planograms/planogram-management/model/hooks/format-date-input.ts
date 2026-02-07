export function FormatDateInput(
  event: Event,
  activateOptions: { activate: boolean; date: null | Date | string }
) {
  const input = event.target as HTMLInputElement

  const start = input.selectionStart
  const raw = input.value.replace(/\D/g, '')

  let formatted = ''
  const day = raw.slice(0, 2)
  const month = raw.slice(2, 4)
  const year = raw.slice(4, 8)
  const hour = raw.slice(8, 10)
  const minute = raw.slice(10, 12)

  if (day) formatted += day
  if (month) formatted += '/' + month
  if (year) {
    formatted += '/' + year
    if (year.length === 4 && raw.length > 8) formatted += ' '
  }

  if (hour) {
    formatted += hour
  }
  if (minute) {
    formatted += ':' + minute
  }

  input.value = formatted

  if (
    day.length === 2 &&
    month.length === 2 &&
    year.length === 4 &&
    hour.length === 2 &&
    minute.length === 2
  ) {
    const dayNum = Math.min(parseInt(day), 31)
    const monthNum = Math.min(parseInt(month), 12)
    const yearNum = Math.max(1900, Math.min(parseInt(year), 2100))
    const hourNum = Math.min(parseInt(hour), 23)
    const minuteNum = Math.min(parseInt(minute), 59)

    const maxDay = new Date(yearNum, monthNum, 0).getDate()
    const adjustedDay = Math.min(dayNum, maxDay)

    activateOptions.date = new Date(yearNum, monthNum - 1, adjustedDay, hourNum, minuteNum)
  } else if (raw === '') {
    activateOptions.date = null
  }

  if (start !== null) {
    const isDeletion =
      (event as InputEvent).inputType === 'deleteContentBackward' ||
      (event as InputEvent).inputType === 'deleteContentForward' ||
      raw.length < (input.value.match(/\d/g)?.length || 0)

    if (isDeletion) {
      let newPos = start
      const segments = [
        { value: day, delimiter: '/' },
        { value: month, delimiter: '/' },
        { value: year, delimiter: ' ' },
        { value: hour, delimiter: ':' },
        { value: minute, delimiter: '' }
      ]

      let cumulativeLength = 0
      for (let i = 0; i < segments.length; i++) {
        const segment = segments[i]
        const segmentLength = segment.value.length
        const totalSegmentLength = segmentLength + (segment.delimiter ? 1 : 0)

        if (start <= cumulativeLength + segmentLength) {
          newPos = cumulativeLength + Math.min(start - cumulativeLength, segmentLength)
          break
        }
        cumulativeLength += totalSegmentLength
      }

      newPos = Math.min(newPos, formatted.length)
      input.setSelectionRange(newPos, newPos)
    }
  }
}
