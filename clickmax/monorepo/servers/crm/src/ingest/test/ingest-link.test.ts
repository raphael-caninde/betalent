import { randomUUID } from 'node:crypto'
import { mockSchema } from '@clickmax/models/base'
import { describe, expect, test } from 'vitest'
import { IngestTokenSchema } from '../../ingest/models.js'
import { createTestFastifyInstance } from '../../util/tests/fastify.js'

describe('ingestLink', () => {
  test('breaks when link is not found', async () => {
    await using app = await createTestFastifyInstance()

    const response = await app.inject({
      method: 'POST',
      url: `/ingest/${randomUUID()}`,
      headers: {},
      body: mockSchema(IngestTokenSchema),
    })

    expect(response.statusCode).toBe(401)
  })
})
