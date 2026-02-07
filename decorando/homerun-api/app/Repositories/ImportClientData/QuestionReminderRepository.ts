import Database, {
  QueryClientContract,
  TransactionClientContract,
} from '@ioc:Adonis/Lucid/Database'
import { CustomError } from 'App/Jobs/ImportClientDatum/ImportClientDatum'
import StatusMigration from 'App/Models/StatusMigration'
import { DateTime } from 'luxon'

/* eslint-disable camelcase */
export const importClientQuestionReminderData = async (
  legacyDatabase: QueryClientContract,
  database: TransactionClientContract,
  clientUUID: string,
  clientId: string,
  startedAt: string | null,
  finishedAt: string | null
) => {
  if (startedAt !== null && finishedAt !== null) {
    await database
      .from('question_reminders')
      .where('client_id', clientUUID)
      .whereBetween('created_at', [startedAt, finishedAt])
      .delete()
  }

  try {
    const questionIds = (await Database.from('questions').select('id')).map((row) => row.id)

    const legacyClientReminders = await legacyDatabase
      .from('aluno_pergunta_nota')
      .select('*')
      .where('id_aluno', String(clientId))
      .whereIn('id_questao', questionIds)
      .exec()

    const remindersArray: Array<{
      question_id: number
      client_id: string
      text: string
    }> = []

    const reminderPromises = legacyClientReminders.map(async (legacyClientReminder) => {
      return {
        question_id: legacyClientReminder.id_questao,
        client_id: clientUUID,
        text: legacyClientReminder.texto,
      }
    })

    const reminderResults = await Promise.all(reminderPromises)
    const validReminders = reminderResults.filter(
      (
        reminder
      ): reminder is {
        question_id: number
        client_id: string
        text: string
      } => reminder !== null
    )
    remindersArray.push(...validReminders)

    if (remindersArray.length > 0) {
      await database.insertQuery().table('question_reminders').insert(remindersArray)
    }

    await StatusMigration.updateOrCreate(
      { clientId: clientUUID },
      {
        status: 'MIGRATING_QUESTION_REMINDER_DATA',
      }
    )
  } catch (error) {
    await StatusMigration.updateOrCreate(
      { clientId: clientUUID },
      {
        status: 'MIGRATING_QUESTION_REMINDER_DATA',
        exception: String(error),
        finishedAt: DateTime.now().toISO()!.slice(0, 19).replace('T', ' '),
      }
    )
    const customError = new CustomError('Failed to import client questions reminders data', error)
    throw customError
  }
}
