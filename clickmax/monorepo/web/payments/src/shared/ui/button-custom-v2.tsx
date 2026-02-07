import type { ButtonHTMLAttributes } from 'react'
import { cn } from '../lib/classnames'
import { useConfigs } from '../model/use-configs'
import Spinner from './spinner'

interface ButtonCustomProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean
}

export const ButtonCustomV2 = ({ loading = false, className, ...props }: ButtonCustomProps) => {
  const { configs } = useConfigs()

  const buttonStyle = {
    '--button-color': configs.buttons.buttonStyle.default.textColor,
    '--button-bg': configs.buttons.buttonStyle.default.backgroundColor,
    '--button-size': configs.buttons.buttonStyle.default.fontSize,
    '--button-family': configs.buttons.buttonStyle.default.fontFamily,
    '--button-weight': configs.buttons.buttonStyle.default.fontWeight,
    '--button-transform': configs.buttons.buttonStyle.default.textTransform,
    '--button-decoration': configs.buttons.buttonStyle.default.textDecoration,
    '--button-hover-color': configs.buttons.buttonStyle.hover.textColor,
    '--button-hover-bg': configs.buttons.buttonStyle.hover.backgroundColor,
    '--button-hover-size': configs.buttons.buttonStyle.hover.fontSize,
    '--button-hover-family': configs.buttons.buttonStyle.hover.fontFamily,
    '--button-hover-weight': configs.buttons.buttonStyle.hover.fontWeight,
    '--button-hover-transform': configs.buttons.buttonStyle.hover.textTransform,
    '--button-hover-decoration': configs.buttons.buttonStyle.hover.textDecoration,
    '--button-pressed-color': configs.buttons.buttonStyle.pressed.textColor,
    '--button-pressed-bg': configs.buttons.buttonStyle.pressed.backgroundColor,
    '--button-pressed-size': configs.buttons.buttonStyle.pressed.fontSize,
    '--button-pressed-family': configs.buttons.buttonStyle.pressed.fontFamily,
    '--button-pressed-weight': configs.buttons.buttonStyle.pressed.fontWeight,
    '--button-pressed-transform': configs.buttons.buttonStyle.pressed.textTransform,
    '--button-pressed-decoration': configs.buttons.buttonStyle.pressed.textDecoration,
    '--button-disabled-color': configs.loader.buttonColor,
    letterSpacing: configs.buttons.buttonStyle.default.letterSpacing,
    borderBottom: configs.buttons.border.borderBottom,
    borderLeft: configs.buttons.border.borderLeft,
    borderTop: configs.buttons.border.borderTop,
    borderRight: configs.buttons.border.borderRight,
    borderColor: configs.buttons.border.borderColor,
    borderStyle: configs.buttons.border.borderStyle,
    borderWidth: configs.buttons.border.borderWidth,
    borderBottomLeftRadius: configs.buttons.borderRadius.bottomLeft,
    borderBottomRightRadius: configs.buttons.borderRadius.bottomRight,
    borderTopLeftRadius: configs.buttons.borderRadius.topLeft,
    borderTopRightRadius: configs.buttons.borderRadius.topRight,
    boxShadow: `${configs.buttons.shadow.shadowX} ${configs.general.shadow.shadowY} ${configs.general.shadow.shadowBlur}  ${configs.buttons.shadow.shadowColor}`,
    textShadow: `${configs.buttons.textShadow.shadowX} ${configs.buttons.textShadow.shadowY} ${configs.buttons.textShadow.shadowBlur}  ${configs.buttons.textShadow.shadowColor}`,
    borderRadius: '6px',
  }

  if (loading) {
    return (
      <button
        type="button"
        className="mt-8 mb-2 h-[36px] w-full rounded-[6px] bg-[#16A34A] px-5 font-inter font-medium text-[#FAFAFA] text-base shadow-sm hover:bg-[#18181B] disabled:cursor-not-allowed disabled:bg-gray-400"
        disabled
        style={{
          ...buttonStyle,
          textShadow: 'none',
          background: configs.loader.buttonColor,
          color: configs.loader.colorText,
        }}
      >
        <Spinner
          className={`h-[16px] w-[16px] animate-spin fill-[${configs.loader.iconColor}] text-[${configs.loader.iconColor2}]`}
          style={{
            color: configs.loader.iconColor,
            fill: configs.loader.iconColor2,
          }}
        />
        {configs.loader.titleText}
      </button>
    )
  }

  return (
    <button
      type="button"
      className={cn(
        'flex h-[36px] w-full items-center justify-center gap-2 rounded-[6px] bg-[#16A34A] px-5 font-inter font-medium text-[#FAFAFA] text-base shadow-sm hover:bg-[#18181B] disabled:cursor-not-allowed disabled:bg-gray-400',
        className,
      )}
      style={buttonStyle}
      {...props}
    >
      {props.children}
    </button>
  )
}
