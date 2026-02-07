import { setTimeout } from 'node:timers/promises'
import { Type } from '@sinclair/typebox'
import { describe, expect, test } from 'vitest'
import { Dispatcher } from '../src/dispatcher.js'
import { event } from '../src/helpers.js'
import { eventsDb } from './util.js'

describe('No Listener', () => {
  test('Deletes queue but keeps messages', async () => {
    const NoListenerEvent = event('no-listener.z.v1', {
      name: Type.String(),
    })

    const dispatcher = new Dispatcher({
      serviceSlug: 'no-listener',
      eventsDb,
      normalDelay: 10,
      realtimeDelay: 10,
      events: [NoListenerEvent],
      handlers: [],
    })

    await dispatcher.registerService()

    const msg = await dispatcher.dispatch('no-listener.z.v1', { name: 'not test' })

    dispatcher.startListener()
    await setTimeout(40)
    dispatcher.stopListener()
    await dispatcher.queueRunners

    // ensure message exists
    await eventsDb
      .selectFrom('Messages')
      .select('id')
      .where('id', '=', msg.id)
      .executeTakeFirstOrThrow()

    // ensure queue is deleted
    const queue = await eventsDb
      .selectFrom('Queues')
      .selectAll()
      .where('messageId', '=', msg.id)
      .where('serviceSlug', '=', dispatcher.config.serviceSlug)
      .execute()

    expect(queue.length).toBe(0)
  })
})
