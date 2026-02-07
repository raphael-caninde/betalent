import Database from '@ioc:Adonis/Lucid/Database'
import BaseSeeder from '@ioc:Adonis/Lucid/Seeder'
import Bull from '@ioc:Rocketseat/Bull'
import ImportClientDatum from 'App/Jobs/ImportClientDatum/ImportClientDatum'
import Client from 'App/Models/Client'

export default class extends BaseSeeder {
  public async run() {
    const legacyDatabase = Database.connection('legacy')

    const legacyClients = (
      await legacyDatabase.from('cliente').select('*').where('migrated', 0)
    ).map((row) => row.email)

    const newClients = await Client.query()
      .where('migrated', 1)
      .whereDoesntHave('migrationStatus', () => {})
      .whereIn('email', legacyClients)

    for (const client of newClients) {
      Bull.add(new ImportClientDatum().key, {
        oldClientId: null,
        clientEmail: client.email,
        table: null,
      })
    }
  }
}
