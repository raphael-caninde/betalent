import type { Plugin } from 'avvio/index.js'
import { sql } from 'kysely'
import { HealthStatus } from 'medicus'
import { avvioMedicusPlugin } from 'medicus/avvio.js'
import { nodeMedicusPlugin } from 'medicus/node.js'
import { pinoMedicusPlugin } from 'medicus/pino.js'
import { Env } from './util/environment.js'
import type { HermesWorkers } from './util/types.js'

export const medicusPlugin: Plugin<void, HermesWorkers> = (instance) => {
  instance.use(
    avvioMedicusPlugin({
      plugins: [nodeMedicusPlugin(), pinoMedicusPlugin(instance.log)],
      checkers: {
        async redis() {
          await instance.redis.ping()
        },
        async hermesDb() {
          await sql`SELECT 1`.execute(instance.hermesDb)
        },
        async eventsDb() {
          await sql`SELECT 1`.execute(instance.eventsDb)
        },
        async crmDb() {
          await sql`SELECT 1`.execute(instance.crmDb)
        },
      },
      backgroundCheckInterval: Env.CLICKMAX_HERMES_WORKER_HEARTBEAT_INTERVAL,
      async onBackgroundCheck(checkResult) {
        if (checkResult.status !== HealthStatus.HEALTHY) {
          return
        }

        // Chama o heartbeat url e espera um resultado 200
        const response = await fetch(Env.CLICKMAX_HERMES_WORKER_HEARTBEAT_URL)

        // Só deveria acontecer caso errarmos o timing do heartbeat
        if (response.status !== 200) {
          instance.log.error(
            {
              body: await response.text(),
              headers: response.headers,
              status: response.status,
            },
            'Received non 200 status from heartbeat',
          )
        }
      },
    }),
  )
}
