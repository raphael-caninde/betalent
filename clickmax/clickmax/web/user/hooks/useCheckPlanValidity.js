export default function useCheckPlanValidity (date, renewal) {
  const daysExpiration = 7

  const compensatedTimeZoneHours = 3
  const currentDate = new Date()
  const expirationDate = new Date(date)
  const renewalDate = new Date(expirationDate)

  currentDate.setHours(currentDate.getHours() + compensatedTimeZoneHours)
  expirationDate.setHours(expirationDate.getHours() + compensatedTimeZoneHours)
  renewalDate.setHours(renewalDate.getHours() + compensatedTimeZoneHours)

  renewalDate.setDate(renewalDate.getDate() - daysExpiration)

  const sevenDaysBeforeExpiration = currentDate >= renewalDate && currentDate < expirationDate
  const sevenDaysAfterExpiration = currentDate > expirationDate && currentDate <= new Date(expirationDate.setDate(expirationDate.getDate() + daysExpiration))

  let daysRemaining = ''
  if (sevenDaysAfterExpiration) {
    const timeDifference = expirationDate.getTime() - currentDate.getTime()
    const daysRemainingValue = Math.min(Math.ceil(timeDifference / (1000 * 3600 * 24)), daysExpiration)
    daysRemaining = daysRemainingValue.toString()
  }

  // if (sevenDaysBeforeExpiration && renewal) {
  //   return { bannerOpen: true, status: 'automaticRenewal' }
  // }

  if (sevenDaysBeforeExpiration) {
    return { bannerOpen: true, status: 'notAutomaticRenewal' }
  }

  if (sevenDaysAfterExpiration) {
    return { bannerOpen: true, status: 'expired', days: daysRemaining }
  }

  return { bannerOpen: false }
}
