import Database, {
  QueryClientContract,
  TransactionClientContract,
} from '@ioc:Adonis/Lucid/Database'
import { CustomError } from 'App/Jobs/ImportClientDatum/ImportClientDatum'
import StatusMigration from 'App/Models/StatusMigration'
import { DateTime } from 'luxon'

/* eslint-disable camelcase */
export const importClientMockResponsesTrainingData = async (
  legacyDatabase: QueryClientContract,
  database: TransactionClientContract,
  clientUUID: string,
  clientId: string,
  startedAt: string | null,
  finishedAt: string | null
) => {
  if (startedAt !== null && finishedAt !== null) {
    await database
      .from('mock_responses_trainings')
      .where('client_id', clientUUID)
      .whereBetween('created_at', [startedAt, finishedAt])
      .delete()
  }

  try {
    const mockIds = (await Database.from('mock_exams').select('id')).map((row) => row.id)

    const questionIds = (await Database.from('questions').select('id')).map((row) => row.id)

    const legacyClientMockResponsesTraining = await legacyDatabase
      .from('simulado_aluno_resposta')
      .select('*')
      .where('id_aluno', String(clientId))
      .whereIn('id_simulado', mockIds)
      .whereIn('id_pergunta', questionIds)
      .exec()

    const mockResponseTrainingArray: Array<{
      question_id: number
      mock_id: number
      client_id: string
      client_response: number
      created_at: Date
      updated_at: Date
    }> = []

    const responsePromises = legacyClientMockResponsesTraining.map(
      async (legacyClientMockResponseTraining) => {
        return {
          question_id: legacyClientMockResponseTraining.id_pergunta,
          mock_id: legacyClientMockResponseTraining.id_simulado,
          client_id: clientUUID,
          client_response: Number(legacyClientMockResponseTraining.resposta),
          created_at: legacyClientMockResponseTraining.data_resposta,
          updated_at: legacyClientMockResponseTraining.data_resposta,
        }
      }
    )

    const responseResults = await Promise.all(responsePromises)
    const validMockResponsesTraining = responseResults.filter(
      (
        response
      ): response is {
        question_id: number
        mock_id: number
        client_id: string
        client_response: number
        created_at: Date
        updated_at: Date
      } => response !== null
    )
    mockResponseTrainingArray.push(...validMockResponsesTraining)

    if (mockResponseTrainingArray.length > 0) {
      await database
        .insertQuery()
        .table('mock_responses_trainings')
        .insert(mockResponseTrainingArray)
    }

    await StatusMigration.updateOrCreate(
      { clientId: clientUUID },
      {
        status: 'MIGRATING_MOCK_RESPONSES_TRAINING_DATA',
      }
    )
  } catch (error) {
    await StatusMigration.updateOrCreate(
      { clientId: clientUUID },
      {
        status: 'MIGRATING_MOCK_RESPONSES_TRAINING_DATA',
        exception: String(error),
        finishedAt: DateTime.now().toISO()!.slice(0, 19).replace('T', ' '),
      }
    )
    const customError = new CustomError(
      'Failed to import client mock responses training data',
      error
    )
    throw customError
  }
}
