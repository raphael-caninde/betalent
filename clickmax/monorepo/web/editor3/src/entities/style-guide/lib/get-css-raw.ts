import { css as beautifyCss } from 'js-beautify'
import { getBorderCss } from '../model/config/border'
import { getButtonCss } from '../model/config/button'
import { getColorsCss } from '../model/config/colors'
import { getCornerCss } from '../model/config/corner'
import { getShadowCss } from '../model/config/shadow'
import { getTypographyCss } from '../model/config/typography'
import type { StyleGuide } from '../model/contracts'

function reduceToString<Target>(
  targets: Array<Target>,
  parser: (target: Target, index: number) => string,
) {
  return targets.reduce((acc, value, index) => {
    const parsed = parser(value, index)

    return `${acc} ${parsed}`
  }, '')
}

export function getCssRaw(styleGuide: StyleGuide) {
  const mobileProtraitWidthMedia = '480px'

  const headline = getTypographyCss(
    { ...styleGuide.typography.headline, type: 'headline' },
    { mobileProtraitWidthMedia },
  )
  const subheadline = getTypographyCss(
    { ...styleGuide.typography.subheadline, type: 'subheadline' },
    { mobileProtraitWidthMedia },
  )
  const content = getTypographyCss(
    { ...styleGuide.typography.content, type: 'content' },
    { mobileProtraitWidthMedia },
  )

  const shadows = reduceToString(styleGuide.shadows, (value, index) =>
    getShadowCss(value, { index: index + 1 }),
  )

  const borders = reduceToString(styleGuide.borders, (value, index) =>
    getBorderCss(value, { index: index + 1 }),
  )

  const corners = reduceToString(styleGuide.corners, (value, index) =>
    getCornerCss(value, { index: index + 1 }),
  )

  const buttons = reduceToString(styleGuide.buttons, (value, index) =>
    getButtonCss(value, {
      index: index + 1,
      mobileProtraitWidthMedia,
    }),
  )

  const colors = getColorsCss(styleGuide.colors)

  return beautifyCss(
    `${colors} ${headline} ${subheadline} ${content} ${shadows} ${borders} ${corners} ${buttons}`,
    {
      preserve_newlines: false,
    },
  )
}
