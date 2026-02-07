import { SHADOW_STYLE_GUIDE_ATTRIBUTE } from '@/shared/model/style-guide-variables'

export interface Shadow {
  style: 'outset' | 'inset'
  xDirection: string
  yDirection: string
  blur: string
  spread: string
  color: string
}

export function getShadowCssProperties(shadow: Shadow) {
  const { blur, color, spread, style, xDirection, yDirection } = shadow

  return `
		box-shadow: ${style === 'inset' ? 'inset' : ''} ${xDirection} ${yDirection}
			${blur} ${spread} ${color};
	`
}

export function getShadowCss(shadow: Shadow, options: { index: number }) {
  const { index } = options

  return `
		[${SHADOW_STYLE_GUIDE_ATTRIBUTE}='style${index}'] {
			${getShadowCssProperties(shadow)}
		}
	`
}
