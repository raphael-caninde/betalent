import BaseSeeder from '@ioc:Adonis/Lucid/Seeder'
import Client from 'App/Models/Client'
import RankingTracking from 'App/Models/RankingTracking'
import { DateTime } from 'luxon'

export default class extends BaseSeeder {
  public async run() {
    const clients = await Client.query().where('migrated', true).preload('clientRanking')

    const rankingTrackings: {
      total: number
      clientId: string
      createdAt: DateTime
    }[] = []

    for (const client of clients) {
      rankingTrackings.push({
        total: client.clientRanking?.totalResponses || 0,
        clientId: client.id,
        createdAt: DateTime.now().minus({ day: 1 }),
      })
    }

    await RankingTracking.createMany(rankingTrackings)
  }
}
