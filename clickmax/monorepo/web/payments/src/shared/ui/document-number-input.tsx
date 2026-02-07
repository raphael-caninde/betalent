import type React from 'react'
import type { InputHTMLAttributes } from 'react'
import { forwardRef } from 'react'
import type { FieldValues } from 'react-hook-form'
import { cn } from '@/shared/lib/classnames'

type DocumentNumberInputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string
  error?: FieldValues
}

const DocumentNumberInput = forwardRef<HTMLInputElement, DocumentNumberInputProps>(
  ({ error, label, ...props }, ref) => {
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
        {label && (
          <label
            htmlFor={props.id}
            className="h-[10px] font-inter font-medium text-[#2D2D2D] text-sm leading-[16.8px]"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={cn(
            'h-[40px] w-full rounded-[6px] border border-[#E4E4E7] bg-[#FFF] px-3 py-1 placeholder:text-[#B7C2D2] focus:outline-none focus:ring-2 focus:ring-blue-500',
            'font-inter font-medium text-sm shadow-sm',
          )}
          {...props}
          type={type}
          value={value}
          onChange={onLocalChange}
        />
        {error && (
          <p className="font-inter font-medium text-red-800 text-sm">
            {error.message ? error.message : 'Campo obrigatório'}
          </p>
        )}
      </div>
    )
  },
)

DocumentNumberInput.displayName = 'DocumentNumberInput'

export default DocumentNumberInput
