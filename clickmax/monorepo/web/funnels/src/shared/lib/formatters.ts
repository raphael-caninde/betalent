import type { Currency } from './constants.js'

/**
 * Get currency symbol based on currency code
 *
 * @example
 * getCurrencySymbol('USD') // '$'
 * getCurrencySymbol('BRL') // 'R$'
 * getCurrencySymbol('EUR') // '€'
 *
 */
export function getCurrencySymbol(currency: Currency) {
  return {
    USD: '$',
    BRL: 'R$',
    EUR: '€',
  }[currency]
}

/**
 * Format currency based on currency code and value
 *
 * @example
 * formatCurrency(100, 'USD') // '$100.00'
 * formatCurrency(50, 'BRL') // 'R$ 50,00'
 * formatCurrency(75, 'EUR') // '75,00 €'
 *
 */
export function formatCurrency(value: number | string, currency: Currency) {
  const parsedValue = Number(value)
  if (!parsedValue || Number.isNaN(parsedValue)) return ''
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
