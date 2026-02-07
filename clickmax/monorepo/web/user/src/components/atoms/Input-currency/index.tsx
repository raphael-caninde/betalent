import { useState } from 'react'
import type { NumberFormatValues } from 'react-number-format'
import { NumberFormatBase } from 'react-number-format'
import { tv, type VariantProps } from 'tailwind-variants'
import { cn } from '@/shared/lib/classnames'

const defaultInput = tv({
  base: 'w-full max-w-full box-border rounded-xl border-none px-6 py-3.5 text-black-base text-sm shadow-box-shadow outline-none transition-colors placeholder:text-gray-500',
  variants: {
    error: {
      true: 'border border-red-400 outline outline-1 outline-red-400 ring-red-400',
      false: '',
    },
  },
  defaultVariants: {
    error: false,
  },
})

const simpleInput = tv({
  base: 'w-full max-w-full box-border border rounded-lg px-3 py-2 text-sm text-neutral-900 placeholder:text-[#989EA4] focus:outline-none focus:ring-1 transition-colors',
  variants: {
    error: {
      true: 'border-red-500 focus:border-red-500',
      false: 'border-[#DEE0E2] focus:ring-slate-700',
    },
  },
  defaultVariants: {
    error: false,
  },
})

type InputStyleProps = VariantProps<typeof defaultInput>

interface InputCurrencyProps extends InputStyleProps {
  currency?: 'BRL' | 'USD' | 'EUR'
  defaultValue?: number | string
  onValueChange?: (values: NumberFormatValues & { floatValue: number }) => void
  error?: boolean
  version?: 'default' | 'simple'
  className?: string
  [key: string]: unknown
}

export default function InputCurrency({
  currency = 'BRL',
  defaultValue,
  onValueChange,
  error,
  version = 'default',
  className,
  ...props
}: InputCurrencyProps) {
  const [value, setValue] = useState<number>(0)

  const handleChange = (v: NumberFormatValues) => {
    const intValue = Math.round(Number.parseFloat(v.value || '0') * 100)
    setValue(intValue)
    if (onValueChange) {
      onValueChange({ ...v, floatValue: intValue })
    }
  }

  const currencyFormatter = (formattedValue: string) => {
    const floatValue = Number.parseFloat(formattedValue)

    if (Number.isNaN(floatValue)) return `${getCurrencySymbol(currency)} 0,00`

    const formattedCurrency = new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency,
    }).format(floatValue / 100)
    return formattedCurrency
  }

  const getCurrencySymbol = (currencyCode: string) => {
    switch (currencyCode) {
      case 'USD':
        return '$'
      case 'EUR':
        return '€'
      default:
        return 'R$'
    }
  }

  const styleClass = version === 'simple' ? simpleInput({ error }) : defaultInput({ error })

  return (
    <NumberFormatBase
      className={cn(styleClass, className)}
      value={defaultValue ?? value / 100}
      format={currencyFormatter}
      onValueChange={handleChange}
      prefix={`${getCurrencySymbol(currency)} `}
      getCaretBoundary={(e) => Array.from({ length: e.length + 1 }).map(() => false)}
      {...props}
    />
  )
}
