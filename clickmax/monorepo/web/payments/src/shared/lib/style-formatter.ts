export function adjustBrightness(hex: string, percent: number) {
  hex = hex.replace(/^#/, '')
  const num = Number.parseInt(hex, 16)
  const r = (num >> 16) + Math.round((255 - (num >> 16)) * percent)
  const g = ((num >> 8) & 0x00ff) + Math.round((255 - ((num >> 8) & 0x00ff)) * percent)
  const b = (num & 0x0000ff) + Math.round((255 - (num & 0x0000ff)) * percent)

  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1).toUpperCase()}`
}
