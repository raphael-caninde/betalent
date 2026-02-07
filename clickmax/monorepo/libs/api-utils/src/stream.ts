/**
 * Acumula um iterator e faz o seu yield em batches  do tamanho `amount`
 */
export async function* batch<T>(
  generator: AsyncIterableIterator<T>,
  size: number,
): AsyncGenerator<T[], void, undefined> {
  const buffer: T[] = []

  for await (const item of generator) {
    buffer.push(item)

    if (buffer.length === size) {
      yield buffer
      buffer.length = 0
    }
  }

  if (buffer.length > 0) {
    yield buffer
  }
}

/**
 * Junta os ids de um array com os ids de um ou mais generators de ids unicos
 */
export async function* joinUniqueIds(
  ids: string[],
  generator?: AsyncIterableIterator<{ id: string }>,
) {
  const seen = new Set<string>(ids)

  yield* seen

  if (generator) {
    for await (const item of generator) {
      if (!seen.has(item.id)) {
        seen.add(item.id)
        yield item.id
      }
    }
  }

  seen.clear()
}

/**
 * Mapeia um generator de objetos com id para um generator de ids
 */
export async function* mapId(
  generator: AsyncIterableIterator<{ id: string }>,
): AsyncGenerator<string, void, undefined> {
  for await (const item of generator) {
    yield item.id
  }
}

export async function* batchPromises<T>(generator: T[], size: number) {
  const buffer: T[] = []

  for await (const item of generator) {
    buffer.push(item)

    if (buffer.length === size) {
      yield buffer
      buffer.length = 0
    }
  }

  if (buffer.length > 0) {
    yield buffer
  }
}
