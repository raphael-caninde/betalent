export function normalizeDateToLocalMidnight(dateStr: string) {
  const date = new Date(dateStr)
  return `${new Date(date.getFullYear(), date.getMonth(), date.getDate())}`
}
