export const calculateDifferenceInDays = (date1: Date, date2: Date) => {
  const normalizedDate1 = new Date(date1)
  normalizedDate1.setHours(0, 0, 0, 0)

  const normalizedDate2 = new Date(date2)
  normalizedDate2.setHours(0, 0, 0, 0)

  const diffTime = Math.abs(normalizedDate2.getTime() - normalizedDate1.getTime())
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
}
