import type { Currency } from './constants/constants'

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
  if (value === null || value === undefined) {
    return 'N/A'
  }

  const parsedValue = Number(value)

  if (Number.isNaN(parsedValue)) return 'N/A'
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

export function formatDate(isoString: string): { ago: string; date: string } {
  const date = new Date(isoString)
  const now = new Date()

  // Calculando diferença de tempo
  const diffMs = now.getTime() - date.getTime()
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHours = Math.floor(diffMin / 60)
  const diffDays = Math.floor(diffHours / 24)
  const diffMonths =
    (now.getFullYear() - date.getFullYear()) * 12 + (now.getMonth() - date.getMonth())
  const diffYears = Math.floor(diffMonths / 12)

  // Formatando o texto relativo (ago)
  let ago: string
  if (diffYears > 0) {
    ago = `${diffYears} ${diffYears === 1 ? 'ano' : 'anos'} atrás`
  } else if (diffMonths > 0) {
    ago = `${diffMonths} ${diffMonths === 1 ? 'mês' : 'meses'} atrás`
  } else if (diffDays > 0) {
    ago = `${diffDays} ${diffDays === 1 ? 'dia' : 'dias'} atrás`
  } else if (diffHours > 0) {
    ago = `${diffHours} ${diffHours === 1 ? 'hora' : 'horas'} atrás`
  } else if (diffMin > 0) {
    ago = `${diffMin} ${diffMin === 1 ? 'minuto' : 'minutos'} atrás`
  } else {
    ago = 'agora mesmo'
  }

  // Formatando a date
  const dia = date.getDate().toString().padStart(2, '0')
  const months = [
    'janeiro',
    'fevereiro',
    'março',
    'abril',
    'maio',
    'junho',
    'julho',
    'agosto',
    'setembro',
    'outubro',
    'novembro',
    'dezembro',
  ]
  const month = months[date.getMonth()]
  const hours = date.getHours().toString().padStart(2, '0')
  const minutes = date.getMinutes().toString().padStart(2, '0')

  const dateStr = `${dia} de ${month} às ${hours}:${minutes}`

  return { ago, date: dateStr }
}
