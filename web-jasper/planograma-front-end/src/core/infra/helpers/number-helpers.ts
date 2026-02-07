export class NumberHelpers {
  static formatCurrency(value: string, locale: string) {
    const currencyValue = Number(value)
    return currencyValue.toLocaleString(locale, {
      style: 'currency',
      currency: 'BRL'
    })
  }

  static formatPercentage(value: string, locale: string) {
    const percentageValue = Number(value) / 100
    return percentageValue.toLocaleString(locale, {
      style: 'percent',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })
  }

  static formatNumberCurrencyBRl(value: number, locale = 'pt-BR') {
    // const numericValue = Number(value.replace(/\D/g, '')) / 100
    // if (isNaN(numericValue)) return ''
    return value.toLocaleString(locale, {
      style: 'currency',
      currency: 'BRL'
    })
  }
}
