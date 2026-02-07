import Database from '@ioc:Adonis/Lucid/Database'
import BaseSeeder from '@ioc:Adonis/Lucid/Seeder'
import StatusMigration from 'App/Models/StatusMigration'
import { importClientLoginData } from 'App/Repositories/ImportClientData/ClientLoginRepository'
import { importClientData } from 'App/Repositories/ImportClientData/ClientRepository'
import { importClientFiltersData } from 'App/Repositories/ImportClientData/FiltersRepository'
import { importClientMockResponsesData } from 'App/Repositories/ImportClientData/MockResponseRepository'
import { importClientMockResponsesTrainingData } from 'App/Repositories/ImportClientData/MockResponseTrainingRepository'
import { importClientNotebooksData } from 'App/Repositories/ImportClientData/NotebooksRepository'
import { importClientQuestionReminderData } from 'App/Repositories/ImportClientData/QuestionReminderRepository'
import {
  importClientResponsesData,
  summaryInfoResponsesData,
} from 'App/Repositories/ImportClientData/QuestionResponseRepository'
import { importRankingTrackingData } from 'App/Repositories/ImportClientData/RankingTrackingRepository'
import { DateTime } from 'luxon'

export default class extends BaseSeeder {
  public async run() {
    const legacyDatabase = Database.connection('legacy')

    const inactiveClients = await legacyDatabase
      .from('cliente')
      .select('email')
      .whereRaw(
        'not exists (SELECT * FROM cliente_login WHERE  data_entrada <= NOW() AND data_entrada >= DATE_ADD(NOW(), INTERVAL - 3 Month) AND cliente_login.id_aluno = cliente.id) AND cliente.migrated = 0'
      )
      .groupBy('email')
      .limit(100)
    let clientActualId = ''
    for (const [index, client] of inactiveClients.entries()) {
      console.log(`Index: ${index}`)
      console.log(client.email, inactiveClients.length)
      const database = await Database.transaction({
        isolationLevel: 'read uncommitted',
      })
      try {
        const { clientId, clientUUID } = await importClientData(legacyDatabase, '', client.email)
        clientActualId = clientUUID
        console.log(clientId, clientUUID)
        const oldDash = await summaryInfoResponsesData(legacyDatabase, clientId)
        console.log(oldDash)
        await importClientLoginData(legacyDatabase, database, clientUUID, clientId, null, null)
        console.log('Importou Login')
        await importClientResponsesData(legacyDatabase, database, clientUUID, clientId, null, null)
        console.log('Importou as respostas')
        await importClientQuestionReminderData(
          legacyDatabase,
          database,
          clientUUID,
          clientId,
          null,
          null
        )
        console.log('Importou os lembretes')
        await importClientNotebooksData(legacyDatabase, database, clientUUID, clientId, null, null)
        console.log('Importa os cadernos')
        await importClientFiltersData(legacyDatabase, database, clientUUID, clientId, null, null)
        console.log('Importa os filtros')

        await importClientMockResponsesTrainingData(
          legacyDatabase,
          database,
          clientUUID,
          clientId,
          null,
          null
        )
        console.log('Importa respostas simulados treino')
        await importClientMockResponsesData(
          legacyDatabase,
          database,
          clientUUID,
          clientId,
          null,
          null
        )
        console.log('Importa respostas simulados prova')
        await importRankingTrackingData(legacyDatabase, clientUUID, clientId)
        console.log('Imprta ranking tracking')
        database.commit()

        await StatusMigration.updateOrCreate(
          { clientId: clientUUID },
          {
            status: 'FINISHED',
            finishedAt: DateTime.now().toISO()!.slice(0, 19).replace('T', ' '),
            info: JSON.stringify({ ...oldDash, migrated: 'inactive script' }),
          }
        )
      } catch (err) {
        database.rollback()
        await StatusMigration.updateOrCreate(
          { clientId: clientActualId },
          {
            status: 'ERROR',
            info: JSON.stringify(err),
          }
        )
      }
    }
  }
}
