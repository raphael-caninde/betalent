import tinycolor from 'tinycolor2'

export const toHex8 = (color: tinycolor.ColorInput) => {
  const abbreviatedHexRegex = /^#?[0-9A-Fa-f]{3}$/

  if (typeof color === 'string' && abbreviatedHexRegex.test(color)) {
    return `#${color.replace('#', '')}`
  }

  return `#${tinycolor(color).toHex8()}`
}

export const getColorAlpha = (color: tinycolor.ColorInput) =>
  +tinycolor(color).getAlpha().toFixed(2)

export const setColorAlpha = (color: tinycolor.ColorInput, alpha: number) =>
  tinycolor(color).setAlpha(alpha)
