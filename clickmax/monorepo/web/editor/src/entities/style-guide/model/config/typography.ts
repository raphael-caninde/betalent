import type { RequiredCSSProperties } from '@/shared/model/contracts'
import { TYPOGRAPHY_STYLE_GUIDE_ATTRIBUTE } from '@/shared/model/style-guide-variables'

export interface TypographySizes {
  letterSpacing: string
  lineHeight: string
  small: string
  medium: string
  large: string
  extraLarge: string
}

export type TypographyTypes = 'headline' | 'subheadline' | 'content'

export interface Typography {
  fontFamily: RequiredCSSProperties<'fontFamily'>
  fontWeight: RequiredCSSProperties<'fontWeight'>
  desktop: TypographySizes
  mobile: TypographySizes
}

export function getTypographyCss(
  typography: Typography & { type: TypographyTypes },
  options: { mobileProtraitWidthMedia: string },
) {
  const { desktop, fontFamily, fontWeight, mobile, type } = typography
  const { mobileProtraitWidthMedia } = options
  const rule = `${TYPOGRAPHY_STYLE_GUIDE_ATTRIBUTE}-${type}`

  const mobileCss = `
		@media (max-width: ${mobileProtraitWidthMedia}) {
			[${rule}] {
				line-height: ${mobile.lineHeight};
				letter-spacing: ${mobile.letterSpacing};
			}

			[${rule}='small'] {
				font-size: ${desktop.small};
			}

			[${rule}='medium'] {
				font-size: ${mobile.medium};
			}

			[${rule}='large'] {
				font-size: ${mobile.large};
			}

			[${rule}='extraLarge'] {
				font-size: ${mobile.extraLarge};
			}
		}
	`

  const desktopCss = `
		[${rule}='small'] {
			font-size: ${desktop.small};
		}

		[${rule}='medium'] {
			font-size: ${desktop.medium};
		}

		[${rule}='large'] {
			font-size: ${desktop.large};
		}

		[${rule}='extraLarge'] {
			font-size: ${desktop.extraLarge};
		}
	`

  return `
		[${rule}]:not(a):not(button) {
			font-family: "${fontFamily}", sans-serif;
			font-weight: ${fontWeight};
			line-height: ${desktop.lineHeight};
			letter-spacing: ${desktop.letterSpacing};
			color: var(--style-guide-color-${type})
		}

		${desktopCss}

		${mobileCss}
	`
}
