import Database, {
  QueryClientContract,
  TransactionClientContract,
} from '@ioc:Adonis/Lucid/Database'
import { CustomError } from 'App/Jobs/ImportClientDatum/ImportClientDatum'
import StatusMigration from 'App/Models/StatusMigration'
import { DateTime } from 'luxon'

/* eslint-disable camelcase */
export const importClientQuestionErrorData = async (
  legacyDatabase: QueryClientContract,
  database: TransactionClientContract,
  clientUUID: string,
  clientId: string,
  startedAt: string | null,
  finishedAt: string | null
) => {
  if (startedAt !== null && finishedAt !== null) {
    await database
      .from('question_errors')
      .where('client_id', clientUUID)
      .whereBetween('created_at', [startedAt, finishedAt])
      .delete()
  }

  try {
    const questionIds = (await Database.from('questions').select('id')).map((row) => row.id)

    const legacyClientErrors = await legacyDatabase
      .from('pergunta_erro')
      .select('*')
      .where('id_aluno', String(clientId))
      .whereIn('id_pergunta', questionIds)
      .exec()
    const errorsArray: Array<{
      question_id: number
      client_id: string
      text: string
      answer: string
      is_readed: number
      is_corrected: number
      app_version: string
      os_version: string
      created_at: Date
      updated_at: Date
    }> = []

    const errorPromises = legacyClientErrors.map(async (legacyClientError) => {
      return {
        question_id: legacyClientError.id_pergunta,
        client_id: clientUUID,
        text: legacyClientError.texto,
        answer: legacyClientError.resposta,
        is_readed: legacyClientError.lido,
        is_corrected: legacyClientError.corrigido,
        app_version: legacyClientError.app_versao,
        os_version: legacyClientError.so_versao,
        created_at: legacyClientError.data_cadastro,
        updated_at: legacyClientError.data_cadastro,
      }
    })

    const errorResults = await Promise.all(errorPromises)
    const validErrors = errorResults.filter(
      (
        error
      ): error is {
        question_id: number
        client_id: string
        text: string
        answer: string
        is_readed: number
        is_corrected: number
        app_version: string
        os_version: string
        created_at: Date
        updated_at: Date
      } => error !== null
    )
    errorsArray.push(...validErrors)

    if (errorsArray.length > 0) {
      await database.insertQuery().table('question_errors').insert(errorsArray)
    }

    await StatusMigration.updateOrCreate(
      { clientId: clientUUID },
      {
        status: 'MIGRATING_QUESTION_ERROR_DATA',
      }
    )
  } catch (error) {
    await StatusMigration.updateOrCreate(
      { clientId: clientUUID },
      {
        status: 'MIGRATING_QUESTION_ERROR_DATA',
        exception: String(error),
        finishedAt: DateTime.now().toISO()!.slice(0, 19).replace('T', ' '),
      }
    )
    const customError = new CustomError('Failed to import client questions errors data', error)
    throw customError
  }
}
