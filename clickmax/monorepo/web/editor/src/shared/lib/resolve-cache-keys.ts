import { toKebabCase } from './naming-helpers'

/**
 * repository and keys will be converted to **kebab-case**
 */
export function resolveCacheKeys<T extends Array<string>>(repository: string, keys: T) {
  const resolvedEntries = keys.map((key) => ({
    [key]: toKebabCase(`${repository}-${key}`),
  }))

  const parsedEntries = resolvedEntries.reduce(
    (acc, value) => ({
      ...acc,
      ...value,
    }),
    {},
  )

  return parsedEntries as Record<T[number], T[number]>
}

export function assembleCacheKey(...keyParts: Array<string>) {
  const key = keyParts.join('-')

  return decodeURIComponent(toKebabCase(key.replace(/&|=/g, '-')))
}
