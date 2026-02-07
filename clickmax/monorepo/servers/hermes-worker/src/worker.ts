import { HermesWorker } from '@clickmax/hermes-core'
import type { Plugin } from 'avvio/index.js'
import { Env } from './util/environment.js'
import type { HermesWorkers } from './util/types.js'

export const workerPlugin: Plugin<void, HermesWorkers> = async (instance) => {
  const worker = new HermesWorker(
    instance.hermesDb,
    instance.crmDb,
    instance.redis,
    Env,
    instance.dispatcher,
    instance.log,
  )

  instance.onClose(async () => {
    await worker[Symbol.asyncDispose]()
  })
}
