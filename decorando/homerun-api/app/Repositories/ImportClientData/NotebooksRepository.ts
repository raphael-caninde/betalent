import Database, {
  QueryClientContract,
  TransactionClientContract,
} from '@ioc:Adonis/Lucid/Database'
import { CustomError } from 'App/Jobs/ImportClientDatum/ImportClientDatum'
import StatusMigration from 'App/Models/StatusMigration'
import { DateTime } from 'luxon'

/* eslint-disable camelcase */
export const importClientNotebooksData = async (
  legacyDatabase: QueryClientContract,
  database: TransactionClientContract,
  clientUUID: string,
  clientId: string,
  startedAt: string | null,
  finishedAt: string | null
) => {
  if (startedAt !== null && finishedAt !== null) {
    await database
      .from('notebooks')
      .where('client_id', clientUUID)
      .whereBetween('created_at', [startedAt, finishedAt])
      .delete()
  }

  try {
    const legacyClientNotebooks = await legacyDatabase
      .from('caderno')
      .select('*')
      .where('id_aluno', String(clientId))
      .exec()

    const questionIds = (await Database.from('questions').select('id')).map((row) => row.id)

    const notebookQuestionsArray: Array<{
      question_id: number
      notebook_id: number
    }> = []

    for (const legacyClientNotebook of legacyClientNotebooks) {
      const notebookResults = await database
        .insertQuery()
        .table('notebooks')
        .returning('id')
        .insert({
          client_id: clientUUID,
          notebook_folder_id: null,
          name: legacyClientNotebook.nome,
        })

      const legacyClientNotebookQuestions = await legacyDatabase
        .from('caderno_questao')
        .select('*')
        .where('id_caderno', String(legacyClientNotebook.id))
        .whereIn('id_questao', questionIds)
        .exec()

      legacyClientNotebookQuestions.forEach(async (legacyClientNotebookQuestion) => {
        notebookQuestionsArray.push({
          question_id: legacyClientNotebookQuestion.id_questao,
          notebook_id: notebookResults[0],
        })
      })
    }

    if (notebookQuestionsArray.length > 0) {
      await database.insertQuery().table('notebook_questions').insert(notebookQuestionsArray)
    }

    await StatusMigration.updateOrCreate(
      { clientId: clientUUID },
      {
        status: 'MIGRATING_NOTEBOOKS_DATA',
      }
    )
  } catch (error) {
    await StatusMigration.updateOrCreate(
      { clientId: clientUUID },
      {
        status: 'MIGRATING_NOTEBOOKS_DATA',
        exception: String(error),
        finishedAt: DateTime.now().toISO()!.slice(0, 19).replace('T', ' '),
      }
    )
    const customError = new CustomError('Failed to import client notebooks data', error)
    throw customError
  }
}
