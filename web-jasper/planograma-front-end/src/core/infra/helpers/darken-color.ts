export function darkenColor(hex: string | undefined, percent: number) {
  if (!hex) return
  const num = parseInt(hex.replace('#', ''), 16)
  let r = (num >> 16) & 255
  let g = (num >> 8) & 255
  let b = num & 255

  r = Math.max(0, r - (r * percent) / 100)
  g = Math.max(0, g - (g * percent) / 100)
  b = Math.max(0, b - (b * percent) / 100)

  return `rgb(${r}, ${g}, ${b})`
}
