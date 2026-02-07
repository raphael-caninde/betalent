/**
 * Indexes an array for faster lookups by a key.
 */
export function indexById<T extends { id: string }>(array: T[]): Record<string, T>
export function indexById<T extends { id: string }>(array: Promise<T[]>): Promise<Record<string, T>>
export function indexById<T extends { id: string }>(
  array: Promise<T[]> | T[],
): Record<string, T> | Promise<Record<string, T>> {
  if (array instanceof Promise) {
    //@ts-expect-error - Promise<T[]> is not assignable to T[]
    return array.then(indexById)
  }

  const items = Object.create(null)

  for (const item of array) {
    items[item.id] = item
  }

  return items
}
