/** Splits the array into smaller chunks */
export function* toChunks<I>(arr: I[], n: number): Generator<I[], void, void> {
  for (let i = 0; i < arr.length; i += n) {
    yield arr.slice(i, i + n)
  }
}

/**
 * Accumulates items from an async iterable into chunks of a given size and calls a function with each chunk
 */
export async function batchAccumulate<I, R>(
  source: AsyncIterableIterator<I>,
  chunkSize: number,
  fn: (acc: I[]) => Promise<R>,
) {
  const items = []
  const result = []

  for await (const item of source) {
    items.push(item)

    if (items.length === chunkSize) {
      result.push(await fn(items))
      items.length = 0
    }
  }

  if (items.length > 0) {
    result.push(await fn(items))
  }

  return result
}
