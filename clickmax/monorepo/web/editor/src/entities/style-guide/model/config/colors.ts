import { BACKGROUND_COLOR_STYLE_GUIDE_ATTRIBUTE } from '@/shared/model/style-guide-variables'

export interface Colors {
  lightest: string
  light: string
  colored: string
  dark: string
  darkest: string
  headline: string
  subheadline: string
  content: string
  link: string
  icon: string
}

type ColorsKey = keyof Colors

export function getColorsCss(colors: Colors) {
  const colorsArray = Object.entries(colors) as Array<[ColorsKey, string]>

  const colorsToVariables = colorsArray.map(
    ([key, value]) => `
		--style-guide-color-${key}: ${value};
		`,
  )

  const colorsToBackgroundRule = colorsArray
    .filter(([key]) =>
      (['lightest', 'light', 'colored', 'dark', 'darkest'] as Array<ColorsKey>).includes(key),
    )
    .map(
      ([key, value]) => `
			[${BACKGROUND_COLOR_STYLE_GUIDE_ATTRIBUTE}="${key}"] {
				background-color: ${value}
			}
		`,
    )

  return `
		:root {
			${colorsToVariables.join('')}
		}

		${colorsToBackgroundRule.join('')}
  `
}
