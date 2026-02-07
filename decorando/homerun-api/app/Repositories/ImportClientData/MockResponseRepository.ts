import Database, {
  QueryClientContract,
  TransactionClientContract,
} from '@ioc:Adonis/Lucid/Database'
import { CustomError } from 'App/Jobs/ImportClientDatum/ImportClientDatum'
import StatusMigration from 'App/Models/StatusMigration'
import { DateTime } from 'luxon'

/* eslint-disable camelcase */
export const importClientMockResponsesData = async (
  legacyDatabase: QueryClientContract,
  database: TransactionClientContract,
  clientUUID: string,
  clientId: string,
  startedAt: string | null,
  finishedAt: string | null
) => {
  if (startedAt !== null && finishedAt !== null) {
    await database
      .from('mock_resolutions')
      .where('client_id', clientUUID)
      .whereBetween('created_at', [startedAt, finishedAt])
      .delete()
  }

  try {
    const categoryIds = (await legacyDatabase.from('categoria_simulado').select('id')).map(
      (row) => row.id
    )

    const mockIds = (
      await legacyDatabase.from('simulado').select('id').whereIn('id_categoria', categoryIds)
    ).map((row) => row.id)

    const questionIds = (await Database.from('questions').select('id')).map((row) => row.id)

    const legacyClientMockResponses = await legacyDatabase
      .from('simulado_real_aluno_resposta')
      .select('*')
      .where('id_aluno', String(clientId))
      .whereIn('id_simulado', mockIds)
      .whereIn('id_pergunta', questionIds)
      .orderBy('token')
      .exec()

    let lastToken = 0

    const mockResponseArray: Array<{
      question_id: number
      resolution_id: number
      client_response: number
    }> = []

    const mockResolutionArray: Array<{
      id: number
      mock_id: number
      client_id: string
    }> = []

    const lastResolution = await Database.from('mock_resolutions').orderBy('id', 'desc').first()

    let nextResolution = lastResolution ? lastResolution.id : 1

    const responsePromises = legacyClientMockResponses.map(async (legacyClientMockResponse) => {
      if (lastToken !== legacyClientMockResponse.token) {
        lastToken = legacyClientMockResponse.token
        nextResolution += 1
        mockResolutionArray.push({
          id: nextResolution,
          mock_id: legacyClientMockResponse.id_simulado,
          client_id: clientUUID,
        })
      }

      return {
        question_id: legacyClientMockResponse.id_pergunta,
        resolution_id: nextResolution,
        client_response: Number(legacyClientMockResponse.resposta),
      }
    })

    const responseResults = await Promise.all(responsePromises)

    const validMockResponses = responseResults.filter(
      (
        response
      ): response is {
        question_id: number
        resolution_id: number
        client_response: number
      } => response !== null
    )

    mockResponseArray.push(...validMockResponses)

    if (mockResolutionArray.length > 0) {
      await database.insertQuery().table('mock_resolutions').insert(mockResolutionArray)
    }

    if (mockResponseArray.length > 0) {
      await database.insertQuery().table('mock_responses').insert(mockResponseArray)
    }

    await StatusMigration.updateOrCreate(
      { clientId: clientUUID },
      {
        status: 'MIGRATING_MOCK_RESPONSES_DATA',
      }
    )
  } catch (error) {
    await StatusMigration.updateOrCreate(
      { clientId: clientUUID },
      {
        status: 'MIGRATING_MOCK_RESPONSES_DATA',
        exception: String(error),
        finishedAt: DateTime.now().toISO()!.slice(0, 19).replace('T', ' '),
      }
    )
    const customError = new CustomError('Failed to import client mock responses data', error)
    throw customError
  }
}
