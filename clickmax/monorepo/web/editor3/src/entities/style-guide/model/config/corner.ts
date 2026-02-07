import { CORNER_STYLE_GUIDE_ATTRIBUTE } from '@/shared/model/style-guide-variables'

export interface Corner {
  separated: boolean
  all: string
  topLeft: string
  topRight: string
  bottomLeft: string
  bottomRight: string
}

export function getCornerCssProperties(corner: Corner) {
  const { all, bottomLeft, bottomRight, separated, topLeft, topRight } = corner

  return separated
    ? `
    border-top-left-radius: ${topLeft}
    border-top-right-radius: ${topRight}
    border-bottom-left-radius: ${bottomLeft}
    border-bottom-right-radius: ${bottomRight}
  `
    : `border-radius: ${all};`
}

export function getCornerCss(corner: Corner, options: { index: number }) {
  const { index } = options

  return `
    [${CORNER_STYLE_GUIDE_ATTRIBUTE}="style${index}"] {
      ${getCornerCssProperties(corner)}
    }
  `
}
