export const rangeWithinBounds = (length: number, from: number, to: number) =>
  from >= 0 && from < length && to >= 0 && to < length

export function moveItem<T>(array: T[], from: number, to: number): T[] {
  if (!rangeWithinBounds(array.length, from, to))
    throw new Error('Índices fora do intervalo do array')

  const item = array.splice(from, 1)[0]!
  array.splice(to, 0, item)
  return array
}

export function arrayMove<T>(array: T[], from: number, to: number, quantity = 1) {
  if (!rangeWithinBounds(array.length, from, to))
    throw new Error('Índices fora do intervalo do array')

  const slice = array.splice(from, quantity)
  array.splice(to, 0, ...slice)
  return array
}

export function arrayMoveCopy<T>(original: T[], from: number, to: number, quantity = 1) {
  if (!rangeWithinBounds(original.length, from, to))
    throw new Error('Índices fora do intervalo do array')
  const array = [...original]
  const slice = array.splice(from, quantity)
  array.splice(to, 0, ...slice)
  return array
}
