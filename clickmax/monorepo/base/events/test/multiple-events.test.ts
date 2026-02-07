import { Type } from '@sinclair/typebox'
import { describe, expect, test } from 'vitest'
import { Dispatcher } from '../src/dispatcher.js'
import { event, listener } from '../src/helpers.js'
import { eventsDb } from './util.js'

const AEvent = event('a.z.v1', {
  c: Type.String(),
})

const BEvent = event('b.z.v1', {
  d: Type.String(),
})

const CEvent = event('c.z.v1', {
  d: Type.String(),
})

describe('Multiple events', () => {
  test('works with a and b', async () => {
    const AListener = listener(AEvent, async () => {
      expect(true).toBe(true)
    })

    const BListener = listener(BEvent, async () => {
      expect(true).toBe(true)
    })

    const CListener = listener(CEvent, async () => {
      expect(true).toBe(true)
    })

    try {
      new Dispatcher({
        serviceSlug: 'error-event',
        eventsDb,
        normalDelay: 10,
        realtimeDelay: 10,
        events: [AEvent, BEvent],
        handlers: [
          AListener,
          BListener,
          //@ts-expect-error - CEvent is not assignable to AEvent | BEvent
          CListener,
        ],
      })

      expect.fail('Should not reach this point')
    } catch (error: any) {
      expect(error.message).toBe('Handler for event c.z.v1 does not exist')
    }
  })
})
