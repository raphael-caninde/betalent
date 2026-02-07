function normalizeHexColor(value: string): string {
  const lValue = value.toLowerCase()

  if (lValue.length === 6) return lValue

  if (lValue[0]) {
    return lValue[0] + lValue[0] + lValue[1] + lValue[1] + lValue[2] + lValue[2]
  }

  return '#000000'
}

function getHexColorValue(value: string): string {
  return normalizeHexColor(value[0] === '#' ? value.slice(1) : value)
}

function displayHexColor(value: string): string {
  return `#${getHexColorValue(value)}`
}

function isHexColorValue(value: string): boolean {
  return value.length === 6 && Number.isFinite(Number(`0x${value}`))
}

function isHexColor(value: string): boolean {
  return isHexColorValue(getHexColorValue(value))
}

const rgbaRegex = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(:,\s*(\d+)\s*)?\)$/i

function matchRgbColor(value: string): RegExpMatchArray | null {
  rgbaRegex.lastIndex = 0
  return value.match(rgbaRegex)
}

function isRgbColor(value: string): boolean {
  return matchRgbColor(value) !== null
}

function convertRgbToHexValue(value: string): string {
  const match = matchRgbColor(value)

  if (!match) return ''

  const [, r, g, b] = match

  return (
    Number(r).toString(16).padStart(2, '0') +
    Number(g).toString(16).padStart(2, '0') +
    Number(b).toString(16).padStart(2, '0')
  )
}

export function isColor(value: string): boolean {
  return value === '' || isHexColor(value) || isRgbColor(value)
}

export function getColorValue(value: string): string {
  if (isHexColor(value)) return getHexColorValue(value)

  if (isRgbColor(value)) return convertRgbToHexValue(value)

  return ''
}

export function displayColor(value: string): string {
  if (isHexColor(value)) return displayHexColor(value)

  if (isRgbColor(value)) return `#${convertRgbToHexValue(value)}`

  return ''
}

export function isColorEqual(v1: string, v2: string): boolean {
  return getColorValue(v1) === getColorValue(v2)
}

interface ColorOption {
  color: string | null
  outline?: boolean
}

export function getDefaultColorOptions(withTransparent: boolean): ColorOption[] {
  return [
    { color: withTransparent ? '' : null, outline: withTransparent },
    { color: '#ffffff', outline: true },
    { color: '#cdcdcd' },
    { color: '#9c9c9c' },
    { color: '#686868' },
    { color: '#373737' },
    { color: '#000000' },
    { color: '#e44234' },
    { color: '#ff8d00' },
    { color: '#ffcd45' },
    { color: '#01cc63' },
    { color: '#25d2d1' },
    { color: '#4e7de9' },
    { color: '#c544ce' },
  ]
}
