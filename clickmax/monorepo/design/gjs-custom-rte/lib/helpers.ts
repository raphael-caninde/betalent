import tinycolor from 'tinycolor2'

export type PreservableStyle =
  | 'color'
  | 'backgroundColor'
  | 'fontStyle'
  | 'textDecoration'
  | 'fontSize'
  | 'fontFamily'
  | 'fontWeight'
  | 'lineHeight'

const isStyleProperty = (
  property: PreservableStyle,
  computedStyle: CSSStyleDeclaration,
): property is PreservableStyle =>
  property in computedStyle && typeof computedStyle[property] === 'string'

export function toRgbAlphaString(color: string): string {
  const { r, g, b, a } = tinycolor(color).toRgb()
  return `rgb(${r} ${g} ${b} / ${a})`
}

export const toHex = (color: string) => `#${tinycolor(color).toHex()}`

export const colorIsTransparent = (color: string) => toRgbAlphaString(color) === 'rgb(0 0 0 / 0)'

export function getHiliteColor(element: HTMLElement | undefined | null) {
  if (!element) return

  const rgb = getComputedStyle(element).backgroundColor

  return { rgb, hex: toHex(rgb) }
}

export function getForeColor(element: HTMLElement | undefined | null) {
  if (!element) return

  const attribute = element?.getAttribute('color') || undefined
  const rgb = getComputedStyle(element).color

  return { rgb, hex: attribute ? toHex(attribute) : undefined }
}

export const createCustomSpan = () => {
  const span = document.createElement('span')
  span.setAttribute('data-rte-custom', 'true')
  return span
}

export const isCustomSpan = (element: HTMLElement | null) => {
  if (!element) return false
  return element.getAttribute('data-rte-custom') === 'true'
}

export function preserveStyles(
  target: HTMLElement,
  computedStyle: CSSStyleDeclaration,
  stylesToPreserve: PreservableStyle[] = [],
) {
  for (const styleName of stylesToPreserve) {
    if (!isStyleProperty(styleName, computedStyle)) continue

    const value = computedStyle[styleName] as string

    const isValueTransparent = colorIsTransparent(value)
    const isValueNormal = value === 'normal'
    const isValueNone = value === 'none'

    if (value && !isValueNormal && !isValueNone && !isValueTransparent) {
      target.style[styleName] = value
    }
  }
}

export function inheritStyles(target: HTMLElement, stylesToPreserve: PreservableStyle[] = []) {
  stylesToPreserve.forEach((style) => {
    target.style[style] = 'inherit'
  })
}
