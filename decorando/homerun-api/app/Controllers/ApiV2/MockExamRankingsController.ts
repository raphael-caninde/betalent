import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Database from '@ioc:Adonis/Lucid/Database'
import MockCategories from 'App/Models/MockCategories'
import MockRankingValidator from 'App/Validators/mockraking/MockRankingValidator'
import Client from 'App/Models/Client'

export default class MockExamRankingsController {
  public async index({ request, response, auth }: HttpContextContract) {
    const user = auth.user as Client
    const { mockId, page, limit } = await request.validate(MockRankingValidator)

    const hasPagination = page && limit
    const currentPage = page || 1
    const currentLimit = limit || 7

    if (!hasPagination) {
      const rankingMock = await Database.from('mock_responses')
        .select('clients.name', 'clients.image_url as photoUrl', 'clients.id as user_id')
        .select(
          Database.raw(
            'COUNT(CASE WHEN mock_responses.client_response = questions.is_true THEN 1 END) as `rank`'
          )
        )
        .join('mock_resolutions', 'mock_resolutions.id', 'mock_responses.resolution_id')
        .join('questions', 'questions.id', 'mock_responses.question_id')
        .join('clients', 'clients.id', 'mock_resolutions.client_id')
        .where('mock_resolutions.mock_id', mockId)
        .groupBy('mock_resolutions.client_id')
        .orderBy('rank', 'desc')

      return response.ok(rankingMock)
    }

    const rankingQuery = Database.from('ranked_clients')
      .with('ranked_clients', (query) =>
        query
          .from('mock_responses')
          .select('clients.name', 'clients.image_url as photoUrl', 'clients.id as user_id')
          .select(
            Database.raw(
              'COUNT(CASE WHEN mock_responses.client_response = questions.is_true THEN 1 END) as score'
            )
          )
          .select(
            Database.raw(
              'ROW_NUMBER() OVER (ORDER BY COUNT(CASE WHEN mock_responses.client_response = questions.is_true THEN 1 END) DESC) AS position'
            )
          )
          .select(Database.raw('COUNT(*) OVER() as total_count'))
          .join('mock_resolutions', 'mock_resolutions.id', 'mock_responses.resolution_id')
          .join('questions', 'questions.id', 'mock_responses.question_id')
          .join('clients', 'clients.id', 'mock_resolutions.client_id')
          .where('mock_resolutions.mock_id', mockId)
          .groupBy('mock_resolutions.client_id')
      )
      .select('*')
      .select(Database.raw('CASE WHEN user_id = ? THEN 1 ELSE 0 END as is_current_user', [user.id]))
      .whereBetween('position', [(currentPage - 1) * currentLimit + 1, currentPage * currentLimit])
      .unionAll((query) =>
        query
          .from('ranked_clients')
          .select('*')
          .select(Database.raw('1 as is_current_user'))
          .where('user_id', user.id)
          .whereNotBetween('position', [
            (currentPage - 1) * currentLimit + 1,
            currentPage * currentLimit,
          ])
      )
      .orderBy('position', 'asc')

    const mockCategoryQuery = MockCategories.query().whereHas('mock', (query) => {
      query.where('id', mockId)
    })

    const [rankingResult, mockCategory] = await Promise.all([rankingQuery, mockCategoryQuery])

    const total = rankingResult.length > 0 ? rankingResult[0].total_count : 0

    const finalRank = rankingResult.map((rank) => ({
      currentUser: rank.is_current_user,
      rank: rank.score,
      position: rank.position,
      name: rank.name,
      photoUrl: rank.photoUrl,
    }))

    const meta = {
      total,
      perPage: currentLimit,
      currentPage: currentPage,
      lastPage: Math.ceil(total / currentLimit),
      firstPage: 1,
      firstPageUrl: '/?page=1',
      lastPageUrl: `/?page=${Math.ceil(total / currentLimit)}`,
      nextPageUrl:
        currentPage < Math.ceil(total / currentLimit) ? `/?page=${currentPage + 1}` : null,
      previousPageUrl: currentPage > 1 ? `/?page=${currentPage - 1}` : null,
    }

    return response.ok({
      meta,
      mockCategory,
      data: finalRank,
    })
  }
}
