import { BaseModel, afterCreate, column } from '@ioc:Adonis/Lucid/Orm'
import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'
import GeneralRanking from './GeneralRanking'

export default class MockResponsesTraining extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()
  public serializeExtras = true

  @column({ isPrimary: true })
  public id: number

  @column({})
  public mockId: number

  @column({})
  public questionId: number

  @column({})
  public clientId: string

  @column({})
  public clientResponse: boolean

  @afterCreate()
  public static async updateRanking(response: MockResponsesTraining) {
    const ranking = await GeneralRanking.query()
      .select('total_responses')
      .where('client_id', response.clientId)
      .first()

    const lastTotalResponse = ranking ? ranking.totalResponses : 0
    const newTotalResponse = 1 + lastTotalResponse

    await GeneralRanking.updateOrCreate(
      { clientId: response.clientId },
      { totalResponses: newTotalResponse }
    )
  }
}
