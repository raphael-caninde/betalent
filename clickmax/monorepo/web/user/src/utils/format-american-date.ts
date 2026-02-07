export const formatAmericanDate = (originalDate: string, reverse = false) => {
  if (reverse) {
    const [day, month, year] = originalDate.split('-')
    return `${year}-${month}-${day}`
  }
  const [year, month, day] = originalDate.split('/')
  return `${day}-${month}-${year}`
}
