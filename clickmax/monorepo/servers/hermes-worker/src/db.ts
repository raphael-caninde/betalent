import { ApiKyselyDb } from '@clickmax/models/api'
import { CrmKyselyDb } from '@clickmax/models/crm'
import { EventsKyselyDb } from '@clickmax/models/events'
import { HermesKyselyDb } from '@clickmax/models/hermes'
import type { Plugin } from 'avvio/index.js'
import { Env } from './util/environment.js'
import type { HermesWorkers } from './util/types.js'

export const databasePlugin: Plugin<void, HermesWorkers> = async (instance) => {
  instance.hermesDb = new HermesKyselyDb(Env)

  instance.crmDb = new CrmKyselyDb(Env)

  instance.eventsDb = new EventsKyselyDb(Env)

  instance.apiDb = new ApiKyselyDb(Env)

  instance.onClose(async () => {
    await instance.hermesDb[Symbol.asyncDispose]()
    await instance.crmDb[Symbol.asyncDispose]()
    await instance.eventsDb[Symbol.asyncDispose]()
    await instance.apiDb[Symbol.asyncDispose]()
  })
}
