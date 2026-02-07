import Database, {
  QueryClientContract,
  TransactionClientContract,
} from '@ioc:Adonis/Lucid/Database'
import { CustomError } from 'App/Jobs/ImportClientDatum/ImportClientDatum'
import StatusMigration from 'App/Models/StatusMigration'
import { DateTime } from 'luxon'

/* eslint-disable camelcase */
export const importClientQuestionCommentData = async (
  legacyDatabase: QueryClientContract,
  database: TransactionClientContract,
  clientUUID: string,
  clientId: string,
  startedAt: string | null,
  finishedAt: string | null
) => {
  if (startedAt !== null && finishedAt !== null) {
    await database
      .from('question_comments')
      .where('client_id', clientUUID)
      .whereBetween('created_at', [startedAt, finishedAt])
      .delete()
  }

  try {
    const questionIds = (await Database.from('questions').select('id')).map((row) => row.id)

    const legacyClientComments = await legacyDatabase
      .from('pergunta_comentario')
      .select('*')
      .where('id_aluno', String(clientId))
      .whereIn('id_pergunta', questionIds)
      .exec()

    const commentsArray: Array<{
      question_id: number
      client_id: string
      text: string
      is_readed: number
      is_accepted: number
      created_at: Date
      updated_at: Date
    }> = []

    const commentPromises = legacyClientComments.map(async (legacyClientComment) => {
      return {
        question_id: legacyClientComment.id_pergunta,
        client_id: clientUUID,
        text: legacyClientComment.texto,
        is_readed: legacyClientComment.lido,
        is_accepted: legacyClientComment.liberar,
        created_at: legacyClientComment.data_cadastro,
        updated_at: legacyClientComment.data_cadastro,
      }
    })

    const commentResults = await Promise.all(commentPromises)
    const validComments = commentResults.filter(
      (
        comment
      ): comment is {
        question_id: number
        client_id: string
        text: string
        is_readed: number
        is_accepted: number
        created_at: Date
        updated_at: Date
      } => comment !== null
    )
    commentsArray.push(...validComments)

    if (commentsArray.length > 0) {
      await database.insertQuery().table('question_comments').insert(commentsArray)
    }

    await StatusMigration.updateOrCreate(
      { clientId: clientUUID },
      {
        status: 'MIGRATING_QUESTION_COMMENT_DATA',
      }
    )
  } catch (error) {
    await StatusMigration.updateOrCreate(
      { clientId: clientUUID },
      {
        status: 'MIGRATING_QUESTION_COMMENT_DATA',
        exception: String(error),
        finishedAt: DateTime.now().toISO()!.slice(0, 19).replace('T', ' '),
      }
    )
    const customError = new CustomError('Failed to import client questions comments data', error)
    throw customError
  }
}
