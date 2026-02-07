export function calculateAdjustedY({
  baseY,
  adjustmentPerCondition,
  numberOfConditions,
}: {
  baseY: number
  adjustmentPerCondition: number
  numberOfConditions: number
}): number {
  return baseY + (numberOfConditions - 1) * adjustmentPerCondition
}
