import type { FastifyBaseLogger } from 'fastify'
import type { Redis } from 'ioredis'

export async function* redisStream<T = unknown>(
  redis: Redis,
  prefix: string,
  logger: FastifyBaseLogger | null,
) {
  let cursor = '0'
  let keys: string[]

  do {
    ;[cursor, keys] = await redis.scan(cursor, 'MATCH', `${prefix}*`, 'COUNT', 127)

    if (keys.length === 0) {
      continue
    }

    // Fetch the values for the keys
    const values = await redis.mget(...keys)

    // Log the keys and their corresponding values
    for (let i = 0; i < keys.length; i++) {
      try {
        yield { key: keys[i]!.slice(prefix.length), value: JSON.parse(values[i]!) as T }

        // skip broken JSON
      } catch (error: any) {
        error.key = keys[i]!
        logger?.error(error)
      }
    }
  } while (cursor !== '0')
}
