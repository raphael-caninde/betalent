import { Type } from '@sinclair/typebox'
import { deferred } from 'fast-defer'
import { describe, expect, test } from 'vitest'
import { Dispatcher } from '../src/dispatcher.js'
import { event, listener } from '../src/helpers.js'
import { eventsDb } from './util.js'

interface Ctx {
  attr: string
}

const ErrorEvent = event('error.z.v1', {
  name: Type.String(),
})

describe('Errored listener', () => {
  test('Logs error thrown', async () => {
    const listened = deferred<void>()

    let err: Error | undefined

    const Listener = listener(ErrorEvent, async (ctx: Ctx, data) => {
      err = new Error('Test error')
      // @ts-expect-error
      err.myProp = data
      //@ts-expect-error
      err.myProp2 = ctx

      listened.resolve()

      throw err
    })

    const dispatcher = new Dispatcher({
      serviceSlug: 'error-event',
      eventsDb,
      context: { attr: 'asd' } as Ctx,
      normalDelay: 10,
      realtimeDelay: 10,
      events: [ErrorEvent],
      handlers: [Listener],
    })

    await dispatcher.registerService()
    dispatcher.startListener()

    const msg = await dispatcher.dispatch('error.z.v1', { name: 'um erro' })

    await listened

    dispatcher.stopListener()

    // waits for all runners to finish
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
      .executeTakeFirstOrThrow()

    expect(queue.status).toBe('failed')

    const error = await eventsDb
      .selectFrom('Errors')
      .selectAll()
      .where('queueId', '=', queue.id)
      .executeTakeFirstOrThrow()

    expect(error.error).toStrictEqual({
      stack: err!.stack,
      message: err!.message,
      name: 'Error',
      myProp: { name: 'um erro' },
      myProp2: { attr: 'asd' },
    })

    expect.assertions(2)
  })
})
