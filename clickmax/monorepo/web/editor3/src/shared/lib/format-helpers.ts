import type { Currency } from './constants'

type ValidValues = string | number

export function toQueryParams(object: Record<string, ValidValues | undefined>) {
  const _object = Object.entries(object)
    .map(([key, value]) => {
      if (!value) return undefined

      return {
        [key]: `${value}`,
      }
    })
    .filter(Boolean)
    .reduce((previous, current) => ({ ...previous, ...current }), {})

  return new URLSearchParams(_object).toString()
}

export const byteFormatter = Intl.NumberFormat('en', {
  notation: 'compact',
  style: 'unit',
  unit: 'byte',
  unitDisplay: 'narrow',
})

export function formatCurrency(value: number | string, currency: Currency) {
  const parsedValue = Number(value)

  if (Number.isNaN(parsedValue)) return ''

  const locales: Record<Currency, string> = {
    USD: 'en-US',
    BRL: 'pt-BR',
    EUR: 'de-DE',
  }

  const formatter = new Intl.NumberFormat(locales[currency], {
    style: 'currency',
    currency,
  })

  return formatter.format(parsedValue / 100)
}
