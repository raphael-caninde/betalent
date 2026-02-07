import { Type } from '@sinclair/typebox'
import { describe, expect, test } from 'vitest'
import { Dispatcher } from '../src/dispatcher.js'
import { event, listener } from '../src/helpers.js'
import { eventsDb } from './util.js'

interface Ctx {
  attr: string
}

const LoadEvent = event('load.z.v1', {
  random: Type.Number(),
})

describe('Load test', () => {
  test('sends 150 messages', async () => {
    const received: any = []
    const sent: any = []

    const Listener = listener(LoadEvent, async (_, data) => {
      received.push(data)

      if (received.length === total) {
        dispatcher.stopListener()
      }
    })

    const dispatcher = new Dispatcher({
      serviceSlug: 'load-test',
      eventsDb,
      context: { attr: 'asd' } as Ctx,
      normalDelay: 10,
      realtimeDelay: 10,
      events: [LoadEvent],
      handlers: [Listener],
    })

    const total = 1.5 * dispatcher.config.batchSize!

    await dispatcher.registerService()

    for (let i = 0; i < total; i++) {
      sent.push(dispatcher.dispatch('load.z.v1', { random: Math.random() }, { mode: 'realtime' }))
    }

    await Promise.all(sent)

    dispatcher.startListener()
    // waits for all runners to finish
    await dispatcher.queueRunners

    expect(sent.length).toBe(total)
    expect(received.length).toBe(total)
  })
})
