import type { GetOfferCheckout2xxConfigs } from '@clickmax/payments-sdk'

type InputStyleFormatterProps = {
  configs: GetOfferCheckout2xxConfigs
  isFocused: boolean
}

export const InputStyleFormatter = ({ configs, isFocused }: InputStyleFormatterProps) => {
  return {
    fontFamily: configs.general.typography.fontFamily,
    fontWeight: configs.general.typography.fontWeight,
    fontSize: configs.general.typography.fontSize,
    color: configs.general.inputs.typography.fontColor,
    backgroundColor: isFocused
      ? configs.general.inputs.color.backgroundActiveColor
      : configs.general.inputs.color.backgroundColor,
    '--placeholder-color': configs.general.inputs.typography.colorPlaceholder,
    borderBottom: configs.general.inputs.border.borderBottom,
    borderLeft: configs.general.inputs.border.borderLeft,
    borderTop: configs.general.inputs.border.borderTop,
    borderRight: configs.general.inputs.border.borderRight,
    borderColor: configs.general.inputs.border.borderColor,
    borderStyle: configs.general.inputs.border.borderStyle,
    borderWidth: configs.general.inputs.border.borderWidth,
    borderBottomLeftRadius: configs.general.inputs.borderRadius.bottomLeft,
    borderBottomRightRadius: configs.general.inputs.borderRadius.bottomRight,
    borderTopLeftRadius: configs.general.inputs.borderRadius.topLeft,
    borderTopRightRadius: configs.general.inputs.borderRadius.topRight,
  }
}

type LabelStyleFormatterProps = {
  configs: GetOfferCheckout2xxConfigs
}

export const LabelStyleFormatter = ({ configs }: LabelStyleFormatterProps) => {
  return {
    color: configs.general.typography.color,
    fontFamily: configs.general.typography.fontFamily,
    /*     fontSize: configs.general.typography.fontSize, */
    letterSpacing: configs.general.typography.letterSpacing,
    lineHeight: configs.general.typography.lineHeight,
  }
}

export const removeOpacityHexColor = (hex: string) => {
  if (hex.startsWith('#') && hex.length === 9) {
    return hex.slice(0, -2)
  }

  return hex
}
