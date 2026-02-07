export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

export function truncate(value: number, digits: number) {
  return Number(value.toFixed(digits))
}
