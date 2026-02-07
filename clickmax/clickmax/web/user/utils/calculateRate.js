export function calculateRate (rate = 0, basePercentage = 100) {
  return Math.round((rate || 0) * basePercentage)
}
