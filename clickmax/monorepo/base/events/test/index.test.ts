import { Type } from '@sinclair/typebox'
import { describe, expect, test } from 'vitest'
import { Dispatcher } from '../src/dispatcher.js'
import { event, listener } from '../src/helpers.js'
import { eventsDb } from './util.js'

interface Ctx {
  val: number
}

const IndexEvent = event('index.z.v1', {
  name: Type.String(),
})

describe('Simple event listener', () => {
  test('Listen to normal event', async () => {
    const Listener = listener(IndexEvent, async (ctx: Ctx, data) => {
      expect(ctx.val).toBe(123)
      expect(data.name).toBe('not test')

      dispatcher.stopListener()
    })

    const dispatcher = new Dispatcher({
      serviceSlug: 'index-normal',
      eventsDb,
      context: { val: 123 } as Ctx,
      normalDelay: 10,
      realtimeDelay: 10,
      events: [IndexEvent],
      handlers: [Listener],
    })

    await dispatcher.registerService()

    dispatcher.startListener()

    await dispatcher.dispatch('index.z.v1', { name: 'not test' })

    // waits for all runners to finish
    await dispatcher.queueRunners

    expect.assertions(2)
  })

  test('Listen to realtime event', async () => {
    const Listener = listener(IndexEvent, async (ctx: Ctx, data) => {
      expect(ctx.val).toBe(321)
      expect(data.name).toBe('test')

      dispatcher.stopListener()
    })

    const dispatcher = new Dispatcher({
      serviceSlug: 'index-realtime',
      eventsDb,
      context: { val: 321 } as Ctx,
      normalDelay: 10,
      realtimeDelay: 10,
      events: [IndexEvent],
      handlers: [Listener],
    })
    await dispatcher.registerService()

    dispatcher.startListener()

    await dispatcher.dispatch('index.z.v1', { name: 'test' }, { mode: 'realtime' })

    // waits for all runners to finish
    await dispatcher.queueRunners

    expect.assertions(2)
  })
})
