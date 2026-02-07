import type React from 'react'
import type { InputHTMLAttributes } from 'react'
import { forwardRef, useState } from 'react'
import type { FieldValues } from 'react-hook-form'
import { cn } from '@/shared/lib/classnames'
import { InputStyleFormatter } from '../lib/input-style-formatter'
import { useConfigs } from '../model/use-configs'

type DocumentNumberInputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string
  error?: FieldValues
}

const DocumentNumberInputCustom = forwardRef<HTMLInputElement, DocumentNumberInputProps>(
  ({ error, label, ...props }, ref) => {
    const [isFocused, setIsFocused] = useState(false)
    const { configs } = useConfigs()

    const inputStyles = InputStyleFormatter({ configs, isFocused })

    const TYPES = {
      CPF: '999.999.999-999',
      CNPJ: '99.999.999/9999-99',
    }
    const MAX_LENGTH = clear(TYPES.CNPJ).length

    const { onChange, type } = props

    let value = clear(props?.value?.toString() || '')

    if (value) {
      value = applyMask(value, TYPES[getMask(value as 'CNPJ' | 'CPF')])
    }

    function onLocalChange(ev: React.ChangeEvent<HTMLInputElement>) {
      let valueMask = clear(ev.target.value)

      const mask = getMask(valueMask) // Cast the value to 'CNPJ' | 'CPF'

      const nextLength = valueMask.length

      if (nextLength > MAX_LENGTH) return

      valueMask = applyMask(valueMask, TYPES[mask])

      ev.target.value = valueMask

      if (onChange) {
        onChange(ev)
      }
    }

    function getMask(valueGetMask: string) {
      return valueGetMask.length > 11 ? 'CNPJ' : 'CPF'
    }

    function applyMask(valueApply: string, mask: string) {
      let result = ''

      let inc = 0
      Array.from(valueApply).forEach((letter, index) => {
        if (!mask[index + inc]?.match(/[0-9]/)) {
          result += mask[index + inc]
          inc++
        }
        result += letter
      })
      return result
    }

    function clear(valueClear: string) {
      return valueClear?.replace(/[^0-9]/g, '')
    }

    return (
      <div className="flex w-full flex-col gap-3">
        <input
          ref={ref}
          className={cn(
            'h-[40px] w-full rounded-[4px] p-4 focus:outline-none focus:ring-2 focus:ring-blue-500',
            'font-manrope font-medium text-sm leading-[21px] placeholder:text-[--placeholder-color]',
          )}
          {...props}
          type={type}
          value={value}
          onChange={onLocalChange}
          onFocus={() => {
            setIsFocused(true)
          }}
          onBlur={(ev) => {
            if (props?.onBlur) {
              props?.onBlur(ev)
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
  },
)

DocumentNumberInputCustom.displayName = 'DocumentNumberInputCustom'

export default DocumentNumberInputCustom
