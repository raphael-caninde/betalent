import Database from '@ioc:Adonis/Lucid/Database'
import { JobContract, JobsOptions } from '@ioc:Rocketseat/Bull'
import Client from 'App/Models/Client'
import StatusMigration from 'App/Models/StatusMigration'
import { DateTime } from 'luxon'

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

export default class UnmigrateClient implements JobContract {
  public key = 'UnmigrateClient'
  public options: JobsOptions = {
    attempts: 10,
    delay: 1000,
    removeOnComplete: 10000,
  }
  public async handle(job: { data: { oldClientId: any; clientEmail: any } }) {
    const {
      data: { oldClientId, clientEmail },
    } = job

    const legacyDatabase = Database.connection('legacy')

    const database = await Database.transaction({
      isolationLevel: 'read uncommitted',
    })

    try {
      const where = oldClientId ? { id: oldClientId } : { email: clientEmail }

      const legacyClient = await legacyDatabase.from('cliente').select('*').where(where).first()

      if (!legacyClient) {
        throw new Error(
          `Could not find legacy client with ID ${oldClientId} or email ${clientEmail}`
        )
      }

      const client = await Client.query().where('email', legacyClient.email).firstOrFail()

      const clientUUID = client.id

      const migration = await Database.from('status_migrations')
        .where('client_id', clientUUID)
        .first()

      const startedAt = migration.started_at
      const finishedAt = migration.finished_at

      await database
        .from('client_logins')
        .where('client_id', clientUUID)
        .whereBetween('created_at', [startedAt, finishedAt])
        .delete()

      await database
        .from('question_responses')
        .where('client_id', clientUUID)
        .whereBetween('created_at', [startedAt, finishedAt])
        .delete()

      await database
        .from('class_clients')
        .where('client_id', clientUUID)
        .whereBetween('created_at', [startedAt, finishedAt])
        .delete()

      await database
        .from('notebooks')
        .where('client_id', clientUUID)
        .whereBetween('created_at', [startedAt, finishedAt])
        .delete()

      await database
        .from('module_client_statuses')
        .where('client_id', clientUUID)
        .whereBetween('created_at', [startedAt, finishedAt])
        .delete()

      await database
        .from('module_comments')
        .where('client_id', clientUUID)
        .whereBetween('created_at', [startedAt, finishedAt])
        .delete()

      await database
        .from('module_errors')
        .where('client_id', clientUUID)
        .whereBetween('created_at', [startedAt, finishedAt])
        .delete()

      await database
        .from('question_comments')
        .where('client_id', clientUUID)
        .whereBetween('created_at', [startedAt, finishedAt])
        .delete()

      await database
        .from('question_errors')
        .where('client_id', clientUUID)
        .whereBetween('created_at', [startedAt, finishedAt])
        .delete()

      await database
        .from('question_reminders')
        .where('client_id', clientUUID)
        .whereBetween('created_at', [startedAt, finishedAt])
        .delete()

      await database
        .from('client_filters')
        .where('client_id', clientUUID)
        .whereBetween('created_at', [startedAt, finishedAt])
        .delete()

      await database
        .from('mock_responses_trainings')
        .where('client_id', clientUUID)
        .whereBetween('created_at', [startedAt, finishedAt])
        .delete()

      await database
        .from('mock_resolutions')
        .where('client_id', clientUUID)
        .whereBetween('created_at', [startedAt, finishedAt])
        .delete()

      database.commit()

      await legacyDatabase.from('cliente').where('email', client.email).update({ migrated: 0 })

      await client
        .merge({
          migrated: false,
        })
        .save()

      await StatusMigration.updateOrCreate(
        { clientId: clientUUID },
        {
          status: 'CLIENT_MIGRATED',
          finishedAt: DateTime.now().toISO()!.slice(0, 19).replace('T', ' '),
        }
      )

      return { status: 'Completed' }
    } catch (error) {
      await database.rollback()
      throw error
    }
  }
}
