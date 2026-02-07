import { randomUUID } from 'node:crypto'
import { Uuid } from '@clickmax/models/base/schema'
import { Type } from '@sinclair/typebox'
import { describe, expect, test } from 'vitest'
import { Dispatcher } from '../src/dispatcher.js'
import { event } from '../src/helpers.js'
import { eventsDb } from './util.js'

interface Ctx {
  val: number
}

const IndexEvent = event('index.z.v1', {
  name: Type.String(),
})

const UuidEvent = event('uuid.z.v1', {
  id: Uuid,
})

describe('Event Validation', () => {
  test('Throws when invalid event is emitted', async () => {
    const dispatcher = new Dispatcher({
      serviceSlug: 'error-validation',
      eventsDb,
      context: { val: 123 } as Ctx,
      normalDelay: 10,
      realtimeDelay: 10,
      events: [IndexEvent],
      handlers: [],
    })

    await dispatcher.registerService()

    try {
      await dispatcher.dispatch('index.z.v1', { name: { not: 'string' } as any })
      expect.fail('Should throw')
    } catch (error: any) {
      expect(error.message).toBe('Invalid event data for index.z.v1')
    }

    try {
      await dispatcher.dispatch('index.z.v1', { name: { not: 123 } as any })
      expect.fail('Should throw')
    } catch (error: any) {
      expect(error.message).toBe('Invalid event data for index.z.v1')
    }

    try {
      await dispatcher.dispatch('index.z.v1', { name: 423 as any })
      expect.fail('Should throw')
    } catch (error: any) {
      expect(error.message).toBe('Invalid event data for index.z.v1')
    }

    expect(dispatcher.running).toBeFalsy()
  })

  test('Remove extra properties', async () => {
    const dispatcher = new Dispatcher({
      serviceSlug: 'extra-properties',
      eventsDb,
      normalDelay: 10,
      realtimeDelay: 10,
      events: [UuidEvent],
      handlers: [],
    })

    await dispatcher.registerService()

    const data = { id: randomUUID(), extra: 'property' }
    const msg = await dispatcher.dispatch('uuid.z.v1', data)

    const message = await eventsDb
      .selectFrom('Messages')
      .select('payload')
      .where('id', '=', msg.id)
      .executeTakeFirstOrThrow()

    // does not adds extra property
    expect(message.payload).toEqual({ id: data.id })
  })
})
