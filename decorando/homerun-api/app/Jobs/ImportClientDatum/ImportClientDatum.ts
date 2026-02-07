import Database from '@ioc:Adonis/Lucid/Database'
import { JobContract, JobsOptions } from '@ioc:Rocketseat/Bull'
import Client from 'App/Models/Client'
import StatusMigration from 'App/Models/StatusMigration'
import { importClientClassesData } from 'App/Repositories/ImportClientData/ClassRepository'
import { importClientLoginData } from 'App/Repositories/ImportClientData/ClientLoginRepository'
import { importClientFiltersData } from 'App/Repositories/ImportClientData/FiltersRepository'
import { importClientMockResponsesData } from 'App/Repositories/ImportClientData/MockResponseRepository'
import { importClientMockResponsesTrainingData } from 'App/Repositories/ImportClientData/MockResponseTrainingRepository'
import { importClientModuleCommentData } from 'App/Repositories/ImportClientData/ModuleCommentRepository'
import { importClientModuleErrorData } from 'App/Repositories/ImportClientData/ModuleErrorRepository'
import { importClientModuleData } from 'App/Repositories/ImportClientData/ModuleRepository'
import { importClientQuestionCommentData } from 'App/Repositories/ImportClientData/QuestionCommentRepository'
import { importClientQuestionErrorData } from 'App/Repositories/ImportClientData/QuestionErrorRepository'
import { importClientQuestionReminderData } from 'App/Repositories/ImportClientData/QuestionReminderRepository'
import {
  importClientResponsesData,
  summaryInfoResponsesData,
} from 'App/Repositories/ImportClientData/QuestionResponseRepository'
import { DateTime } from 'luxon'
import { importClientData } from '../../Repositories/ImportClientData/ClientRepository'
// import SendRedefinition from '../SendRedefinition/SendRedefinition'
// import randomstring from 'randomstring'
import { reimportClientNotebooksData } from 'App/Repositories/ImportClientData/NotebookReimportRepository'
import { importClientNotebooksData } from 'App/Repositories/ImportClientData/NotebooksRepository'
import { importRankingTrackingData } from 'App/Repositories/ImportClientData/RankingTrackingRepository'

/*
|--------------------------------------------------------------------------
| Job setup
|--------------------------------------------------------------------------
|
| This is the basic setup for creating a job, but you can override
| some settings.
|
| You can get more details by looking at the bullmq documentation.
| https://docs.bullmq.io/
*/

export class CustomError extends Error {
  constructor(message: string, public originalError: any) {
    super(`${message}. Original error: ${originalError.message}`)
    this.stack += `\n\nOriginal stack trace:\n${originalError.stack}`
  }
}

export default class ImportClientDatum implements JobContract {
  public key = 'ImportClientDatum'
  public options: JobsOptions = {
    attempts: 10,
    delay: 1000,
    removeOnComplete: 10000,
  }
  public async handle(job: { data: { oldClientId: any; clientEmail: any; table: any } }) {
    const {
      data: { oldClientId, clientEmail, table },
    } = job

    const legacyDatabase = Database.connection('legacy')

    const database = await Database.transaction({
      isolationLevel: 'read uncommitted',
    })

    try {
      let startedAt = null
      let finishedAt = null
      if (table) {
        const where = oldClientId ? { id: oldClientId } : { email: clientEmail }

        const legacyClient = await legacyDatabase.from('cliente').select('*').where(where).first()

        const client = await Client.query().where('email', legacyClient.email).firstOrFail()

        const migration = await Database.from('status_migrations')
          .where('client_id', client.id)
          .first()

        startedAt = migration ? migration.started_at : null
        finishedAt = migration ? migration.finished_at : null
      }

      const { clientId, clientUUID } = await importClientData(
        legacyDatabase,
        oldClientId,
        clientEmail,
        table
      )

      let legacySummaryInfo = {}

      if (!table || table === 'importClientResponsesData') {
        const oldDash = await summaryInfoResponsesData(legacyDatabase, clientId)
        legacySummaryInfo = oldDash
      }

      if (!table || table === 'importClientLoginData')
        await importClientLoginData(
          legacyDatabase,
          database,
          clientUUID,
          clientId,
          startedAt,
          finishedAt
        )

      if (!table || table === 'importClientResponsesData')
        await importClientResponsesData(
          legacyDatabase,
          database,
          clientUUID,
          clientId,
          startedAt,
          finishedAt
        )

      if (!table || table === 'importClientClassesData')
        await importClientClassesData(
          legacyDatabase,
          database,
          clientUUID,
          clientId,
          startedAt,
          finishedAt
        )

      if (table === 'reimportClientNotebooksData')
        await reimportClientNotebooksData(legacyDatabase, database, clientUUID, clientId)

      if (!table || table === 'importClientModuleData')
        await importClientModuleData(
          legacyDatabase,
          database,
          clientUUID,
          clientId,
          startedAt,
          finishedAt
        )

      if (!table || table === 'importClientModuleCommentData')
        await importClientModuleCommentData(
          legacyDatabase,
          database,
          clientUUID,
          clientId,
          startedAt,
          finishedAt
        )

      if (!table || table === 'importClientModuleErrorData')
        await importClientModuleErrorData(
          legacyDatabase,
          database,
          clientUUID,
          clientId,
          startedAt,
          finishedAt
        )

      if (!table || table === 'importClientQuestionCommentData')
        await importClientQuestionCommentData(
          legacyDatabase,
          database,
          clientUUID,
          clientId,
          startedAt,
          finishedAt
        )

      if (!table || table === 'importClientQuestionErrorData')
        await importClientQuestionErrorData(
          legacyDatabase,
          database,
          clientUUID,
          clientId,
          startedAt,
          finishedAt
        )

      if (!table || table === 'importClientQuestionReminderData')
        await importClientQuestionReminderData(
          legacyDatabase,
          database,
          clientUUID,
          clientId,
          startedAt,
          finishedAt
        )

      if (!table || table === 'importClientNotebooksData')
        await importClientNotebooksData(
          legacyDatabase,
          database,
          clientUUID,
          clientId,
          startedAt,
          finishedAt
        )

      if (!table || table === 'importClientFiltersData')
        await importClientFiltersData(
          legacyDatabase,
          database,
          clientUUID,
          clientId,
          startedAt,
          finishedAt
        )

      if (!table || table === 'importClientMockResponsesTrainingData')
        await importClientMockResponsesTrainingData(
          legacyDatabase,
          database,
          clientUUID,
          clientId,
          startedAt,
          finishedAt
        )

      if (!table || table === 'importClientMockResponsesData')
        await importClientMockResponsesData(
          legacyDatabase,
          database,
          clientUUID,
          clientId,
          startedAt,
          finishedAt
        )

      if (!table || table === 'importRankingTrackingData')
        await importRankingTrackingData(legacyDatabase, clientUUID, clientId)

      database.commit()

      await StatusMigration.updateOrCreate(
        { clientId: clientUUID },
        {
          status: 'FINISHED',
          finishedAt: DateTime.now().toISO()!.slice(0, 19).replace('T', ' '),
          info: JSON.stringify(legacySummaryInfo),
        }
      )

      return { status: 'Completed' }
    } catch (error) {
      await database.rollback()
      throw error
    }
  }
}
