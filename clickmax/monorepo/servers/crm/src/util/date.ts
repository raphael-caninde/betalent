function isValidDate(date: Date) {
  return date instanceof Date && !Number.isNaN(date.getTime())
}

// Se date é uma data válida, retorna date, senão retorna a data atual.
export function getValidDateOrNow(date: Date) {
  return isValidDate(date) ? date : new Date()
}
