import { tp } from '@clickmax/api-utils'
import { sql } from 'kysely'
import { HealthStatus } from 'medicus'
import { fastifyMedicusPlugin } from 'medicus/fastify.js'
import { nodeMedicusPlugin } from 'medicus/node.js'
import { Env } from './util/environment.js'

export const medicusPlugin = tp(async (app) => {
  await app.register(fastifyMedicusPlugin, {
    debug: Env.CLICKMAX_ENV !== 'production',
    route: false,
    plugins: [nodeMedicusPlugin()],
    checkers: {
      async paymentsDb(ctx) {
        await sql`SELECT 1`.execute(ctx.paymentsDb)
      },
      async crmDb(ctx) {
        await sql`SELECT 1`.execute(ctx.crmDb)
      },
      async productsDb(ctx) {
        await sql`SELECT 1`.execute(ctx.productsDb)
      },
      async eventsDb(ctx) {
        await sql`SELECT 1`.execute(ctx.eventsDb)
      },
      async funnelsDb(ctx) {
        await sql`SELECT 1`.execute(ctx.funnelsDb)
      },
      async affiliatesDb(ctx) {
        await sql`SELECT 1`.execute(ctx.affiliatesDb)
      },
      async apiDb(ctx) {
        await sql`SELECT 1`.execute(ctx.apiDb)
      },
      async redis(ctx) {
        await ctx.redis.ping()
      },
    },
    backgroundCheckInterval: Env.CLICKMAX_PAYMENTS_WORKER_HEARTBEAT_INTERVAL,
    async onBackgroundCheck(checkResult) {
      if (checkResult.status !== HealthStatus.HEALTHY) {
        return
      }

      // Chama o heartbeat url e espera um resultado 200
      const response = await fetch(Env.CLICKMAX_PAYMENTS_WORKER_HEARTBEAT_URL)

      // Só deveria acontecer caso errarmos o timing do heartbeat
      if (response.status !== 200) {
        app.log.error(
          {
            body: await response.text(),
            headers: response.headers,
            status: response.status,
          },
          'Received non 200 status from heartbeat',
        )
      }
    },
  })
})
