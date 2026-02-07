import { DateTime } from 'luxon'
import { afterCreate, BaseModel, BelongsTo, belongsTo, column } from '@ioc:Adonis/Lucid/Orm'
import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'
import GeneralRanking from './GeneralRanking'
import Question from './Question'
import RankingTracking from './RankingTracking'

export default class QuestionResponse extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column({ isPrimary: true })
  public id: number

  @column()
  public questionId: number

  @column()
  public clientId: string

  @column()
  public clientResponse: boolean

  @column()
  public isCorrect: boolean

  @column()
  public isCurrent: boolean

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime

  @afterCreate()
  public static async updateRanking(response: QuestionResponse) {
    const ranking = await GeneralRanking.query((response as any).modelOptions)
      .select('total_responses')
      .where('client_id', response.clientId)
      .first()

    const lastTotalResponse = ranking ? ranking.totalResponses : 0
    const newTotalResponse = 1 + lastTotalResponse

    await GeneralRanking.updateOrCreate(
      { clientId: response.clientId },
      { totalResponses: newTotalResponse },
      (response as any).modelOptions
    )
  }

  @afterCreate()
  public static async updateRankingTracking(response: QuestionResponse) {
    const today = DateTime.now().toFormat('yyyy-MM-dd')

    const lastRankingTracking = await RankingTracking.query((response as any).modelOptions)
      .where('client_id', response.clientId)
      .andWhere('created_at', '>=', today)
      .orderBy('id', 'desc')
      .first()

    await RankingTracking.create(
      {
        clientId: response.clientId,
        total: (lastRankingTracking?.total || 0) + 1,
      },
      (response as any).modelOptions
    )
  }

  @belongsTo(() => Question)
  public question: BelongsTo<typeof Question>
}
