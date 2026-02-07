import { randomUUID } from 'node:crypto'
import { fromShortenToUUID, shortenId } from '@clickmax/api-utils'
import { describe, expect, test } from 'vitest'

describe('shortenId', () => {
  test('should be able to encode and decode id', async () => {
    const uuid = randomUUID()
    const shortId = shortenId(uuid)
    expect(shortId.startsWith('CX-')).toBeTruthy()

    const uuidRollback = fromShortenToUUID(shortId)
    expect(uuidRollback).toEqual(uuid)
  })
})
