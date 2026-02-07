import { fromSchema } from '@clickmax/envs'
import { ClickmaxKyselyDbOptions } from '@clickmax/models/base/schema'
import { EventsKyselyDb } from '@clickmax/models/events'
import { Type } from '@sinclair/typebox'
import { afterAll, beforeAll } from 'vitest'

export let eventsDb!: EventsKyselyDb

beforeAll(() => {
  const envs = fromSchema(Type.Composite([ClickmaxKyselyDbOptions]))

  eventsDb = new EventsKyselyDb(envs)
})

afterAll(async () => {
  await eventsDb[Symbol.asyncDispose]()
})
