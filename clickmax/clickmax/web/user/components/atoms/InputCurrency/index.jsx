'use client'

import { cn } from '@/utils/classnames'
import React, { useState } from 'react'
import { NumberFormatBase } from 'react-number-format'

export default function InputCurrency ({ currency = 'BRL', defaultValue, onValueChange, error, className, ...props }) {
  const [value, setValue] = useState('')

  const handleChange = (v) => {
    const intValue = Math.round(parseFloat(v.value) * 100)
    setValue(intValue)
    if (onValueChange) {
      onValueChange({ ...v, floatValue: intValue })
    }
  }

  const currencyFormatter = (formattedValue) => {
    const floatValue = parseFloat(formattedValue)

    if (isNaN(floatValue)) return `${getCurrencySymbol(currency)} 0,00`

    const formattedCurrency = new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency,
    }).format(floatValue / 100)
    return formattedCurrency
  }

  const getCurrencySymbol = (currency) => {
    switch (currency) {
      case 'USD':
        return '$'
      case 'EUR':
        return '€'
      case 'BRL':
      default:
        return 'R$'
    }
  }

  return (
    <NumberFormatBase
      className={cn('px-6 py-3.5 text-sm border-none focus:border-none transition-colors ring-1 ring-inset ring-gray-400 hover:ring-inset hover:ring-gray-500 focus:ring-gray-500 outline-none text-black-base placeholder:text-gray-500 rounded-full', error && 'ring-red-400', className)}
      value={defaultValue || Number(value) / 100}
      format={currencyFormatter}
      onValueChange={handleChange}
      prefix={getCurrencySymbol(currency) + ' '}
      allowEmptyFormatting
      decimalSeparator=","
      thousandSeparator="."
      decimalScale={2}
      getCaretBoundary={e => Array.from({ length: e.length + 1 }).map(() => false)}
      {...props}
    />
  )
}
