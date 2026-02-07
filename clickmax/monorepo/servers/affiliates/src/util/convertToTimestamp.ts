export const convertToTimestamp = (dateString: string, isFinal = false) => {
  const [day, month, year] = dateString.split('/').map(Number)

  if (Number.isNaN(day) || Number.isNaN(month) || Number.isNaN(year)) {
    throw new Error('Invalid date format')
  }

  const date = new Date(year!, month! - 1, day)

  if (isFinal) {
    date.setHours(23, 59, 59, 999)
  } else {
    date.setHours(0, 0, 0, 0)
  }

  return date
}
