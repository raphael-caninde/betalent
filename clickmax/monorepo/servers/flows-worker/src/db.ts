import { CrmKyselyDb } from '@clickmax/models/crm'
import { EventsKyselyDb } from '@clickmax/models/events'
import { FlowsKyselyDb } from '@clickmax/models/flows'
import type { Plugin } from 'avvio/index.js'
import { Env } from './util/environment.js'
import type { FlowWorkers } from './util/types.js'

export const databasePlugin: Plugin<void, FlowWorkers> = async (instance) => {
  instance.flowsDb = new FlowsKyselyDb(Env)

  instance.crmDb = new CrmKyselyDb(Env)

  instance.eventsDb = new EventsKyselyDb(Env)

  instance.onClose(async () => {
    await instance.flowsDb[Symbol.asyncDispose]()
    await instance.crmDb[Symbol.asyncDispose]()
  })
}
