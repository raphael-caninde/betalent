export function calculateBadgeType (percent) {
  switch (true) {
    case percent > 0:
      return 'ascendent'
    case percent < 0:
      return 'descendent'
    default:
      return 'neutral'
  }
}
