export const formatAmericanDate = (originalDate, reverse = false) => {
  if (reverse) {
    const [day, month, year] = originalDate.split('-')
    return `${year}-${month}-${day}`
  } else {
    const [year, month, day] = originalDate.split('/')
    return `${day}-${month}-${year}`
  }
}
