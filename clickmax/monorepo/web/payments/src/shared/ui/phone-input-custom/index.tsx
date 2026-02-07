import type { LegacyRef } from 'react'
import { forwardRef, useState } from 'react'
import type { FieldValues } from 'react-hook-form'

import { PhoneInput, type PhoneInputProps, type PhoneInputRefType } from 'react-international-phone'
import 'react-international-phone/style.css'

import './styles.css'
import { useConfigs } from '@/shared/model/use-configs'

type InputProps = PhoneInputProps & {
  id?: string
  label?: string
  error?: FieldValues
}

const InputPhoneCustom = forwardRef<PhoneInputProps, InputProps>(({ error, ...props }, ref) => {
  const [isFocused, setIsFocused] = useState(false)

  const { configs } = useConfigs()

  const inputStyles = {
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
    /*      borderBottomLeftRadius: configs.general.inputs.borderRadius.bottomLeft, */
    borderBottomRightRadius: configs.general.inputs.borderRadius.bottomRight,
    /*    borderTopLeftRadius: configs.general.inputs.borderRadius.topLeft, */
    borderTopRightRadius: configs.general.inputs.borderRadius.topRight,
  }
  return (
    <div className="flex w-full flex-col gap-3">
      <PhoneInput
        ref={ref as LegacyRef<PhoneInputRefType>}
        defaultCountry="br"
        countrySelectorStyleProps={{
          buttonStyle: {
            borderBottomLeftRadius: configs.general.inputs.borderRadius.bottomLeft,
            borderTopLeftRadius: configs.general.inputs.borderRadius.topLeft,
            backgroundColor: isFocused
              ? configs.general.inputs.color.backgroundActiveColor
              : configs.general.inputs.color.backgroundColor,
            borderBottom: configs.general.inputs.border.borderBottom,
            borderLeft: configs.general.inputs.border.borderLeft,
            borderTop: configs.general.inputs.border.borderTop,
            borderRight: configs.general.inputs.border.borderRight,
            borderColor: configs.general.inputs.border.borderColor,
            borderStyle: configs.general.inputs.border.borderStyle,
            borderWidth: configs.general.inputs.border.borderWidth,
          },
        }}
        inputStyle={inputStyles}
        inputProps={{
          onFocusCapture: () => setIsFocused(true),
          onBeforeInputCapture: () => setIsFocused(true),
        }}
        value={props.value}
        preferredCountries={['br', 'ao', 'us']}
        {...props}
      />
      {error && (
        <p className="font-manrope font-medium text-red-800 text-sm leading-[150%]">
          {error.message ? error.message : 'Campo obrigatório'}
        </p>
      )}
    </div>
  )
})

InputPhoneCustom.displayName = 'InputPhoneCustom'

export default InputPhoneCustom
