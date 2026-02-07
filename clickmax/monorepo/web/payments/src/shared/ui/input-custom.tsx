'use client'

import { forwardRef, type InputHTMLAttributes, useState } from 'react'
import type { FieldValues } from 'react-hook-form'

import { cn } from '../lib/classnames'
import { InputStyleFormatter } from '../lib/input-style-formatter'
import { useConfigs } from '../model/use-configs'

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string
  error?: FieldValues
  onBlurOptionalFunc?: () => void
}

const InputCustom = forwardRef<HTMLInputElement, InputProps>(({ error, ...props }, ref) => {
  const [isFocused, setIsFocused] = useState(false)

  const { configs } = useConfigs()

  const inputStyles = InputStyleFormatter({ configs, isFocused })

  return (
    <div className="flex w-full flex-col gap-2">
      <input
        className={cn(
          'h-10 w-full px-3 py-1 placeholder:text-[#71717A]',
          'font-inter font-normal text-sm leading-[20px] shadow-sm placeholder:text-[--placeholder-color]',
        )}
        ref={ref}
        {...props}
        onFocus={() => {
          setIsFocused(true)
        }}
        onBlur={() => {
          if (props?.onBlurOptionalFunc) {
            props.onBlurOptionalFunc()
          }
          setIsFocused(false)
        }}
        style={inputStyles}
      />
      {error && (
        <p className="font-manrope font-medium text-red-800 text-sm leading-[150%]">
          {error.message ? error.message : 'Campo obrigatório'}
        </p>
      )}
    </div>
  )
})

InputCustom.displayName = 'InputCustom'

export default InputCustom
