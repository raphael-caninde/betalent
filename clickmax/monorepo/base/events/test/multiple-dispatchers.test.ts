import { Type } from '@sinclair/typebox'
import { describe, expect, test } from 'vitest'
import { Dispatcher } from '../src/dispatcher.js'
import { event, listener } from '../src/helpers.js'
import { eventsDb } from './util.js'

describe('Multiple Dispatchers', () => {
  test('Sends to only one dispatcher', async () => {
    const MultipleDispatcherEvent = event('multiple.dispatcher.v1', {
      name: Type.String(),
    })

    const mdListener = listener(MultipleDispatcherEvent, async (_, data, dispatcher) => {
      expect(data.name).toBe('NAME EVENT')
      expect(dispatcher.config.serviceSlug).not.toBe('d1') // emitter
      expect(dispatcher.config.serviceSlug).not.toBe('d4') // ignored

      dispatcher.stopListener()
    })

    const d1 = new Dispatcher({
      serviceSlug: 'd1',
      eventsDb,
      normalDelay: 10,
      realtimeDelay: 10,
      events: [MultipleDispatcherEvent],
      handlers: [mdListener],
    })

    const d2 = new Dispatcher({
      serviceSlug: 'd2',
      eventsDb,
      normalDelay: 10,
      realtimeDelay: 10,
      events: [MultipleDispatcherEvent],
      handlers: [mdListener],
    })

    const d3 = new Dispatcher({
      serviceSlug: 'd3',
      eventsDb,
      normalDelay: 10,
      realtimeDelay: 10,
      events: [MultipleDispatcherEvent],
      handlers: [mdListener],
    })

    const d4 = new Dispatcher({
      serviceSlug: 'd4',
      eventsDb,
      normalDelay: 10,
      realtimeDelay: 10,
      events: [MultipleDispatcherEvent],
      handlers: [mdListener],
    })

    for (const d of [d1, d2, d3, d4]) {
      await d.registerService()
      d.startListener()
    }

    const msg = await d1.dispatch(
      'multiple.dispatcher.v1',
      { name: 'NAME EVENT' },
      { queueTo: ['d2', 'd3'] },
    )

    for (const d of [d2, d3]) {
      await d.queueRunners
    }

    for (const d of [d1, d4]) {
      d.stopListener()
      await d.queueRunners
    }

    // Ensure message exists
    await eventsDb
      .selectFrom('Messages')
      .select('id')
      .where('id', '=', msg.id)
      .executeTakeFirstOrThrow()

    const queue = await eventsDb
      .selectFrom('Queues')
      .selectAll()
      .where('messageId', '=', msg.id)
      .orderBy('serviceSlug')
      .execute()

    expect(queue.length).toBe(2)
    expect(queue.map((q) => q.serviceSlug)).toStrictEqual(['d2', 'd3'])

    expect.assertions(8) // d2+d3 * 3 + 2 do queue
  })
})
