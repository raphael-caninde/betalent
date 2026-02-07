import { QueryClientContract } from '@ioc:Adonis/Lucid/Database'
import { CustomError } from 'App/Jobs/ImportClientDatum/ImportClientDatum'
import RankingTracking from 'App/Models/RankingTracking'
import StatusMigration from 'App/Models/StatusMigration'
import { DateTime } from 'luxon'

export const importRankingTrackingData = async (
  legacyDatabase: QueryClientContract,
  clientUUID: string,
  clientId: string
) => {
  try {
    const legacyResponses = await legacyDatabase
      .from('pergunta_aluno_resposta')
      .select('*')
      .where('id_aluno', clientId)
      .with('pergunta', (query) => {
        query.select('id', 'id_modulo', 'id_disciplina', 'id_assunto', 'id_banca')
      })

    const totalQuestions = legacyResponses.length

    await RankingTracking.updateOrCreate(
      { clientId: clientUUID },
      {
        total: totalQuestions,
      }
    )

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
