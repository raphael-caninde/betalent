function normalizeHexColor (value) {
  const lValue = value.toLowerCase()

  if (lValue.length === 6) return lValue

  return lValue[0] + lValue[0] + lValue[1] + lValue[1] + lValue[2] + lValue[2]
}

function getHexColorValue (value) {
  return normalizeHexColor(value[0] === '#' ? value.slice(1) : value)
}

function displayHexColor (value) {
  return '#' + getHexColorValue(value)
}

function isHexColorValue (value) {
  return value.length === 6 && isFinite(Number('0x' + value))
}

function isHexColor (value) {
  return isHexColorValue(getHexColorValue(value))
}

const rgbaRegex =
  /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(:,\s*(\d+)\s*)?\)$/i

function matchRgbColor (value) {
  rgbaRegex.lastIndex = 0
  return value.match(rgbaRegex)
}

function isRgbColor (value) {
  return matchRgbColor(value) !== null
}

function convertRgbToHexValue (value) {
  const match = matchRgbColor(value)

  if (!match) return ''

  const [, r, g, b] = match

  return (
    Number(r).toString(16).padStart(2, '0') +
    Number(g).toString(16).padStart(2, '0') +
    Number(b).toString(16).padStart(2, '0')
  )
}

export function isColor (value) {
  return value === '' || isHexColor(value) || isRgbColor(value)
}

export function getColorValue (value) {
  if (isHexColor(value)) return getHexColorValue(value)

  if (isRgbColor(value)) return convertRgbToHexValue(value)

  return ''
}

export function displayColor (value) {
  if (isHexColor(value)) return displayHexColor(value)

  if (isRgbColor(value)) return '#' + convertRgbToHexValue(value)

  return ''
}

export function isColorEqual (v1, v2) {
  return getColorValue(v1) === getColorValue(v2)
}

export function getDefaultColorOptions (
  withTransparent
) {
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
