export function countPercentualProgress (listBooleanElements) {
  const totalElements = Object.values(listBooleanElements).length
  const trueElements = Object.values(listBooleanElements).filter(Boolean).length

  return `${Math.round((trueElements / totalElements) * 100)}%`
}
