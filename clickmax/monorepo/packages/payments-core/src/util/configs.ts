import currency from 'currency.js'

export const DEFAULT_SPLIT_PERCENTAGE = 94

const DEFAULT_CURRENCY_CONFIG: currency.Options = {
  fromCents: true,
  precision: 2,
  symbol: 'R$ ',
  decimal: ',',
  separator: '.',
  increment: 0.01,
}

const DEFAULT_PERCENTAGE_CONFIG: currency.Options = {
  fromCents: false,
  precision: 2,
  symbol: '%',
  decimal: ',',
  separator: '.',
  increment: 0.01,
  pattern: '#!',
  negativePattern: '-#!',
}

export type DefaultCurrency = (value: currency.Any) => currency
export const defaultCurrency: DefaultCurrency = (value) => currency(value, DEFAULT_CURRENCY_CONFIG)

export type DefaultPercentage = (value: currency.Any) => currency
export const defaultPercentage: DefaultPercentage = (value) =>
  currency(value, DEFAULT_PERCENTAGE_CONFIG)
