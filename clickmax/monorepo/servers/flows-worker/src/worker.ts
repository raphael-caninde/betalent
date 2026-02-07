import { eventsDispatcherFactory, FlowWorker } from '@clickmax/flows-engine'
import type { Plugin } from 'avvio/index.js'
import { Env } from './util/environment.js'
import type { FlowWorkers } from './util/types.js'

export const workerPlugin: Plugin<void, FlowWorkers> = async (instance) => {
  const dispatcher = eventsDispatcherFactory(
    'worker',
    instance.flowsDb,
    instance.eventsDb,
    instance.log,
  )

  const worker = new FlowWorker(
    instance.flowsDb,
    instance.crmDb,
    instance.redis,
    Env,
    instance.log,
    dispatcher,
  )

  await dispatcher.registerService()
  // Worker não escuta por eventos, logo não precisa de setupListener

  instance.onClose(async () => {
    await worker[Symbol.asyncDispose]()
  })
}
