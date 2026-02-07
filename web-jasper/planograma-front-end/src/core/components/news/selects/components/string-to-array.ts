import type { NumberOrNumbers, StringOrStrings } from '../selects-services'

export function stringToArray(value?: StringOrStrings) {
  if (!value) return []

  return typeof value === 'string' ? [value] : value
}

export function numberToArray(value?: NumberOrNumbers) {
  if (!value) return []

  return typeof value === 'number' ? [value] : value
}

export function arrayIsEmpty(value?: any) {
  return !value || value?.length === 0
}
