import { expect, test } from 'vitest'
import { createTestFastifyInstance } from '../util/test/fastify.js'

test('Api starts and stops gracefully', async () => {
  await using app = await createTestFastifyInstance()

  const request = await app.inject().get('/email-stream/domains')
  const response = request.json()

  expect(response).toStrictEqual({
    statusCode: 401,
    error: 'Unauthorized',
    message: 'Unauthorized',
  })
})
