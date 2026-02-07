export function percentage(current: number, previous: number) {
  if (previous === 0) {
    return 0
  }

  const decimals = 3
  const fixed = 10 ** decimals
  return Math.trunc(((current - previous) / previous) * 100 * fixed) / fixed
}
