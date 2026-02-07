export function checkIfHasMinimumAge(birthDate: Date) {
  const minimumAge = 18
  const birth = new Date(birthDate)
  const today = new Date()
  const age = today.getFullYear() - birth.getFullYear()
  const monthDiff = today.getMonth() - birth.getMonth()
  const dayDiff = today.getDate() - birth.getDate()
  return (
    age > minimumAge || (age === minimumAge && (monthDiff > 0 || (monthDiff === 0 && dayDiff >= 0)))
  )
}
