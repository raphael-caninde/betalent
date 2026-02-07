import type { RequiredCSSProperties } from '@/shared/model/contracts'
import { BUTTON_STYLE_GUIDE_ATTRIBUTE } from '@/shared/model/style-guide-variables'
import type { Border } from './border'
import { getBorderCssProperties } from './border'
import type { Corner } from './corner'
import { getCornerCssProperties } from './corner'
import type { Shadow } from './shadow'
import { getShadowCssProperties } from './shadow'

interface ButtonState {
  background: string
  textColor: string
  // subTextColor: string
}

interface TextStyle {
  fontFamily: RequiredCSSProperties<'fontFamily'>
  fontWeight: RequiredCSSProperties<'fontWeight'>
  fontSize: string
  fontSizeMobile: string
  letterSpacing: string
  lineHeight: string
  textCasing: RequiredCSSProperties<'textTransform'>
  textDecoration: RequiredCSSProperties<'textDecoration'>
}

export interface Button {
  states: {
    default: ButtonState
    hover: ButtonState
    pressed: ButtonState
  }
  border?: Border
  corner: Corner
  shadow?: Shadow
  primaryText: TextStyle
  // subText: TextStyle & { marginTop: string }
}

export function getButtonCss(
  button: Button,
  options: { index: number; mobileProtraitWidthMedia: string },
) {
  const { border, corner, shadow, states, primaryText } = button
  const { index, mobileProtraitWidthMedia } = options

  const rule = `[${BUTTON_STYLE_GUIDE_ATTRIBUTE}="style${index}"]`

  return `
    ${rule} {
      ${shadow ? getShadowCssProperties(shadow) : ''}
      ${border ? getBorderCssProperties(border) : ''}
      ${getCornerCssProperties(corner)}
      background-color: ${states.default.background};
      color: ${states.default.textColor};
      font-family: "${primaryText.fontFamily}", sans-serif;
      font-size: ${primaryText.fontSize};
      letter-spacing: ${primaryText.letterSpacing};
      line-height: ${primaryText.lineHeight};
      text-transform: ${primaryText.textCasing};
      text-decoration: ${primaryText.textDecoration};
    }

    ${rule}:hover {
      background-color: ${states.hover.background};
      color: ${states.hover.textColor};
    }

    ${rule}:active {
      background-color: ${states.pressed.background};
      color: ${states.pressed.textColor};
    }

		@media (max-width: ${mobileProtraitWidthMedia}) {
      ${rule} {
        font-size: ${primaryText.fontSizeMobile};
      }
    }
  `
}
