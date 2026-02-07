import { db } from '@shared/database/kysely.js'
import { Env } from '@shared/lib/environment.js'
import { Queue, Worker } from 'bullmq'
import cron from 'node-cron'

const connectionOptions = {
  host: Env.REDIS_HOST,
  port: Env.REDIS_PORT,
}

export const seasonRecreationQueue = new Queue('seasonRecreation', {
  connection: connectionOptions,
})

export const seasonRecreationWorker = new Worker(
  'seasonRecreation',
  async (job) => {
    if (job.name === 'checkExpiredSeasons') {
      const now = new Date()
      const tomorrow = new Date(now)
      tomorrow.setDate(now.getDate() + 1)

      const expired = await db
        .selectFrom('farm.seasons')
        .where('farm.seasons.endAt', '>=', now)
        .where('farm.seasons.endAt', '<', tomorrow)
        .where('farm.seasons.deletedAt', 'is', null)
        .select('id')
        .execute()

      for (const { id: seasonId } of expired) {
        await seasonRecreationQueue.add('recreateSeason', { seasonId })
      }
    }

    if (job.name === 'recreateSeason') {
      const { seasonId } = job.data as { seasonId: string }

      const season = await db
        .selectFrom('farm.seasons')
        .where('id', '=', seasonId)
        .selectAll()
        .executeTakeFirstOrThrow()

      const plots = await db
        .selectFrom('farm.seasonFieldPlots as sfp')
        .innerJoin('farm.fieldPlots as fp', 'sfp.fieldPlotId', 'fp.id')
        .where('sfp.seasonId', '=', seasonId)
        .select(['fp.id'])
        .execute()

      const newSeason = await db
        .insertInto('farm.seasons')
        .values({
          farmId: season.farmId,
          name: new Date().toISOString(),
        })
        .returningAll()
        .executeTakeFirstOrThrow()

      const relations = plots.map((p) => ({
        seasonId: newSeason.id,
        fieldPlotId: p.id,
      }))
      await db.insertInto('farm.seasonFieldPlots').values(relations).execute()
    }
  },
  { connection: connectionOptions },
)

cron.schedule(
  '0 0 * * *',
  async () => {
    await seasonRecreationQueue.add('checkExpiredSeasons', {})
  },
  {
    timezone: 'America/Fortaleza',
  },
)
