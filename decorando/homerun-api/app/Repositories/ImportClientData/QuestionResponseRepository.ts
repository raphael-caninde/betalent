import Database, {
  QueryClientContract,
  TransactionClientContract,
} from '@ioc:Adonis/Lucid/Database'
import { CustomError } from 'App/Jobs/ImportClientDatum/ImportClientDatum'
import GeneralRanking from 'App/Models/GeneralRanking'
import StatusMigration from 'App/Models/StatusMigration'
import { DateTime } from 'luxon'

/* eslint-disable camelcase */
export const importClientResponsesData = async (
  legacyDatabase: QueryClientContract,
  database: TransactionClientContract,
  clientUUID: string,
  clientId: string,
  startedAt: string | null,
  finishedAt: string | null
) => {
  if (startedAt !== null && finishedAt !== null) {
    await database
      .from('question_responses')
      .where('client_id', clientUUID)
      .whereBetween('created_at', [startedAt, finishedAt])
      .delete()
  }

  try {
    const legacyClientResponses = await legacyDatabase
      .from('pergunta_aluno_resposta')
      .select('id_pergunta', 'id_aluno', 'resposta', 'resposta_atual', 'data_resposta')
      .where('id_aluno', String(clientId))
      .exec()

    const responsesArray: Array<{
      question_id: number
      client_id: string
      client_response: number
      is_correct: number
      is_current: number
      created_at: Date
      updated_at: Date
    }> = []

    const responsePromises = legacyClientResponses.map(async (legacyClientResponse) => {
      const question = await Database.from('questions')
        .where('id', legacyClientResponse.id_pergunta)
        .select('id', 'is_true')
        .first()

      if (!question) {
        return null
      }

      const clientResponse = legacyClientResponse.resposta ? question.is_true : !question.is_true

      return {
        question_id: legacyClientResponse.id_pergunta,
        client_id: clientUUID,
        client_response: Number(clientResponse),
        is_correct: Number(legacyClientResponse.resposta),
        is_current: Number(legacyClientResponse.resposta_atual),
        created_at: legacyClientResponse.data_resposta,
        updated_at: legacyClientResponse.data_resposta,
      }
    })

    const responseResults = await Promise.all(responsePromises)
    const validResponses = responseResults.filter(
      (
        response
      ): response is {
        question_id: number
        client_id: string
        client_response: number
        is_correct: number
        is_current: number
        created_at: Date
        updated_at: Date
      } => response !== null
    )
    responsesArray.push(...validResponses)

    if (responsesArray.length > 0) {
      await database.insertQuery().table('question_responses').insert(responsesArray)
    }
    const oldRanking: Array<{ id: number; id_aluno: number; total_respostas: number }> =
      await legacyDatabase.from('ranking_geral').where('id_aluno', String(clientId)).exec()

    if (oldRanking[0]) {
      await GeneralRanking.updateOrCreate(
        { clientId: clientUUID },
        { clientId: clientUUID, totalResponses: oldRanking[0].total_respostas }
      )
    }
    await StatusMigration.updateOrCreate(
      { clientId: clientUUID },
      {
        status: 'MIGRATING_QUESTIONS_DATA',
      }
    )
  } catch (error) {
    await StatusMigration.updateOrCreate(
      { clientId: clientUUID },
      {
        status: 'MIGRATING_QUESTIONS_DATA',
        exception: String(error),
        finishedAt: DateTime.now().toISO()!.slice(0, 19).replace('T', ' '),
      }
    )
    const customError = new CustomError('Failed to import question responses data', error)
    throw customError
  }
}

export const summaryInfoResponsesData = async (
  legacyDatabase: QueryClientContract,
  clientId: string
) => {
  const mockResponseQuery = (query) => {
    const select = [
      Database.raw(`
        COUNT(CASE WHEN simulado_real__aluno_resposta.resposta = 1 THEN 1 END) as correctTotalQuestions,
        COUNT(CASE WHEN simulado_real__aluno_resposta.resposta = 0 THEN 1 END) as incorrectTotalQuestions,
        COUNT(*) as totalQuestions`),
    ]
    query
      .from('simulado_real__aluno_resposta')
      .select(...select)
      .join('pergunta', 'simulado_real__aluno_resposta.id_pergunta', 'pergunta.id')
      .where('simulado_real__aluno_resposta.id_aluno', clientId)
  }

  const mockTrainingResponseQuery = (query) => {
    const select = [
      Database.raw(`
      COUNT(CASE WHEN simulado_aluno_resposta.resposta = 1 THEN 1 END) as correctTotalQuestions,
      COUNT(CASE WHEN simulado_aluno_resposta.resposta = 0 THEN 1 END) as incorrectTotalQuestions,
      COUNT(*) as totalQuestions`),
    ]

    query
      .from('simulado_aluno_resposta')
      .select(...select)
      .join('pergunta', 'simulado_aluno_resposta.id_pergunta', 'pergunta.id')
      .where('simulado_aluno_resposta.id_aluno', clientId)
  }
  const questionResponsesQuery = (query) => {
    const select = [
      Database.raw(`
      COUNT(CASE WHEN pergunta_aluno_resposta.resposta = 1 THEN 1 END) as correctTotalQuestions,
      COUNT(CASE WHEN pergunta_aluno_resposta.resposta = 0 THEN 1 END) as incorrectTotalQuestions,
      COUNT(*) as totalQuestions`),
    ]

    query
      .from('pergunta_aluno_resposta')
      .select(...select)
      .join('pergunta', 'pergunta_aluno_resposta.id_pergunta', 'pergunta.id')
      .where('pergunta_aluno_resposta.id_aluno', clientId)
  }

  const countTotals = await legacyDatabase
    .query()
    .with('mock_responses_x', (query) => mockResponseQuery(query))
    .with('mock_responses_trainings_x', (query) => mockTrainingResponseQuery(query))
    .with('question_responses_x', (query) => questionResponsesQuery(query))
    .select(
      Database.raw(`
      (questionResponses.correctTotalQuestions + mockResponsesTrainings.correctTotalQuestions + mockResponses.correctTotalQuestions) as totalCorrect,
      (questionResponses.incorrectTotalQuestions + mockResponsesTrainings.incorrectTotalQuestions + mockResponses.incorrectTotalQuestions) as totalIncorrect,
      (questionResponses.totalQuestions + mockResponsesTrainings.totalQuestions + mockResponses.totalQuestions) as total
  `)
    )
    .from({
      mockResponses: 'mock_responses_x',
      questionResponses: 'question_responses_x',
      mockResponsesTrainings: 'mock_responses_trainings_x',
    })

  const totalAnswers = countTotals[0].total
  const correctAnswers = countTotals[0].totalCorrect
  const incorrectAnswers = countTotals[0].totalIncorrect

  return {
    totalQuestions: totalAnswers,
    totalCorrect: correctAnswers,
    totalIncorrect: incorrectAnswers,
  }
}
