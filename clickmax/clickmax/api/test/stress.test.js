import { test, expect, beforeAll, afterAll } from 'vitest'
import autocannon from 'autocannon'
import { decodeFromCompressedBase64 } from 'hdr-histogram-js'
import { getServer } from '../standalone.js'

let app
let port
let base

beforeAll(async() => {
  app = await getServer(false)
  app.get('/test/stress', (_, reply) => {
    reply.send('Stress')
  })
  await app.listen()
  port = app.server.address().port
  base = path => `http://localhost:${port}${path}`
})

afterAll(async() => {
  await app.close()
})

test.todo('should have good performance', async() => {
  const results = await autocannon({ duration: 5, url: base('/test/stress'), skipAggregateResult: true })
  expect(results.non2xx).toBe(0)
  expect(results.errors).toBe(0)
  const histogram = decodeFromCompressedBase64(results.latencies)
  expect(histogram.getValueAtPercentile(99)).toBeLessThan(50)
  expect(results.totalCompletedRequests).toBeGreaterThan(50000)
}, 7000)
