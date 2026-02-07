export function generateDateList(startDate: Date) {
  const result: { day: number; date: string }[] = []
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  let dayCount = 1

  while (startDate < today) {
    result.push({
      day: dayCount,
      date: startDate.toISOString().split('T')[0]!,
    })

    startDate.setDate(startDate.getDate() + 1)
    dayCount++
  }

  return result
}
