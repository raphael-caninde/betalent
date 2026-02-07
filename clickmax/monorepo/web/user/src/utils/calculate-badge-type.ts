export function calculateBadgeType(percent: number) {
  switch (true) {
    case percent > 0:
      return 'ascendent'
    case percent < 0:
      return 'descendent'
    default:
      return 'neutral'
  }
}
