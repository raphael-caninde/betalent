import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Database from '@ioc:Adonis/Lucid/Database'
import Client from 'App/Models/Client'

export default class RankingsController {
  public async index({ response, request, auth }: HttpContextContract) {
    const user = auth.user as Client
    const page = parseInt(request.input('page', 1))
    const limit = parseInt(request.input('limit', 7))

    const currentPage = page || 1
    const currentLimit = limit || 7
    const offset = (currentPage - 1) * currentLimit

    const [topResult, totalResult] = await Promise.all([
      Database.rawQuery(
        `
        SELECT
          clients.name,
          clients.image_url as photoUrl,
          clients.id as user_id,
          general_rankings.total_responses as score,
          CASE WHEN clients.id = ? THEN 1 ELSE 0 END as is_current_user
        FROM general_rankings
        INNER JOIN clients ON clients.id = general_rankings.client_id
        ORDER BY general_rankings.total_responses DESC
        LIMIT ? OFFSET ?
      `,
        [user.id, currentLimit, offset]
      ),
      Database.from('general_rankings').count('* as total').first(),
    ])

    const topRankings: any[] = topResult[0] || []

    const finalRank = topRankings.map((rank, index) => ({
      currentUser: rank.is_current_user,
      rank: rank.score,
      position: offset + index + 1,
      name: rank.name,
      photoUrl: rank.photoUrl,
    }))

    const userInTop = topRankings.some((rank) => rank.is_current_user === 1)

    if (!userInTop) {
      const userResult = await Database.rawQuery(
        `
        SELECT
          clients.name,
          clients.image_url as photoUrl,
          clients.id as user_id,
          general_rankings.total_responses as score,
          (SELECT COUNT(*) + 1
           FROM general_rankings gr
           WHERE gr.total_responses > general_rankings.total_responses) as position
        FROM general_rankings
        INNER JOIN clients ON clients.id = general_rankings.client_id
        WHERE clients.id = ?
      `,
        [user.id]
      )

      const userRanking = userResult[0]?.[0]

      if (userRanking) {
        finalRank.push({
          currentUser: 1,
          rank: userRanking.score,
          position: userRanking.position,
          name: userRanking.name,
          photoUrl: userRanking.photoUrl,
        })
      }
    }

    const total = totalResult?.total || 0

    const meta = {
      total: Number(total),
      perPage: currentLimit,
      currentPage: currentPage,
      lastPage: Math.ceil(Number(total) / currentLimit),
      firstPage: 1,
      firstPageUrl: '/?page=1',
      lastPageUrl: `/?page=${Math.ceil(Number(total) / currentLimit)}`,
      nextPageUrl:
        currentPage < Math.ceil(Number(total) / currentLimit) ? `/?page=${currentPage + 1}` : null,
      previousPageUrl: currentPage > 1 ? `/?page=${currentPage - 1}` : null,
    }

    return response.ok({
      meta,
      data: finalRank,
    })
  }
}
