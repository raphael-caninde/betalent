import { createDispatcher } from '@clickmax/hermes-core'
import type { Plugin } from 'avvio/index.js'
import { Env } from './util/environment.js'
import type { HermesWorkers } from './util/types.js'

export const eventsPlugin: Plugin<void, HermesWorkers> = async (instance) => {
  const dispatcher = createDispatcher(
    instance.eventsDb,
    instance.hermesDb,
    instance.apiDb,
    Env,
    instance.log,
    'worker',
  )

  await dispatcher.registerService()
  // Worker não escuta por eventos, logo não precisa de setupListener

  return dispatcher
}
