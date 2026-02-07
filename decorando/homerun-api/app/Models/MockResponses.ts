import { BaseModel, BelongsTo, afterCreate, belongsTo, column } from '@ioc:Adonis/Lucid/Orm'
import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'

import Question from './Question'
import GeneralRanking from './GeneralRanking'
import MockResolution from './MockResolution'

export default class MockResponses extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column({ isPrimary: true })
  public id: number

  @column({})
  public resolutionId: number

  @column({})
  public questionId: number

  @column({})
  public clientResponse: boolean

  @belongsTo(() => MockResolution, {
    foreignKey: 'resolutionId',
  })
  public resolution: BelongsTo<typeof MockResolution>

  @belongsTo(() => Question, {
    foreignKey: 'questionId',
  })
  public question: BelongsTo<typeof Question>

  @afterCreate()
  public static async updateRanking(response: MockResponses) {
    const mockResolution = await MockResolution.query()
      .where('id', response.resolutionId)
      .firstOrNotFound()
    const ranking = await GeneralRanking.query()
      .select('total_responses')
      .where('client_id', mockResolution.clientId)
      .first()

    const lastTotalResponse = ranking ? ranking.totalResponses : 0
    const newTotalResponse = 1 + lastTotalResponse

    await GeneralRanking.updateOrCreate(
      { clientId: mockResolution.clientId },
      { totalResponses: newTotalResponse }
    )
  }
}
