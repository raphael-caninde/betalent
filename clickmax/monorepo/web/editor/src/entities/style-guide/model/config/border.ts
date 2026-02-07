import { css } from '@/shared/lib/tagged-template-literals'
import type { RequiredCSSProperties } from '@/shared/model/contracts'
import { BORDER_STYLE_GUIDE_ATTRIBUTE } from '@/shared/model/style-guide-variables'

export interface Border {
  style: RequiredCSSProperties<'borderStyle'>
  color: string
  width: string
}

export function getBorderCssProperties(border: Border) {
  const { color, width, style } = border

  return css`
		border-style: ${style};
		border-color: ${color};
		border-width: ${width};
	`
}

export function getBorderCss(border: Border, options: { index: number }) {
  const { index } = options

  return css`
		[${BORDER_STYLE_GUIDE_ATTRIBUTE}='style${index}'] {
			${getBorderCssProperties(border)}
		}
	`
}
