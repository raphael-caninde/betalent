export function calculateDaysAgo(date: string): number {
  const today = new Date()
  const lastModified = new Date(date)
  const differenceInTime = today.getTime() - lastModified.getTime()
  const differenceInDays = Math.floor(differenceInTime / (1000 * 3600 * 24))

  return differenceInDays
}

export function dayToString(date: string): string {
  const lastModified = new Date(date)

  return lastModified.toLocaleDateString('pt-BR')
}
