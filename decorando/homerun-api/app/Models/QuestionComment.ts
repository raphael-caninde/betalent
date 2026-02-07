import { DateTime } from 'luxon'
import { BaseModel, BelongsTo, belongsTo, column } from '@ioc:Adonis/Lucid/Orm'
import Question from './Question'
import Client from './Client'
import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'

export default class QuestionComment extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column({ isPrimary: true })
  public id: number

  @column()
  public questionId: number

  @belongsTo(() => Question)
  public question: BelongsTo<typeof Question>

  @column()
  public clientId: string

  @belongsTo(() => Client)
  public client: BelongsTo<typeof Client>

  @column()
  public text: string

  @column()
  public isReaded: boolean

  @column()
  public isAccepted: boolean

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime
}
