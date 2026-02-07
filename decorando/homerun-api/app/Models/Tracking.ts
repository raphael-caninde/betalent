import { DateTime } from 'luxon'
import { BaseModel, BelongsTo, belongsTo, column } from '@ioc:Adonis/Lucid/Orm'
import Client from './Client'
import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'

export type Actions =
  | 'emailClicked'
  | 'newPlatformPageButtonClicked'
  | 'questionCTA'
  | 'mockCTA'
  | 'classCTA'
  | 'freeSevenQuestionsModalCTA'
  | 'phoneModalView'
  | 'phoneModalPostpone'
  | 'phoneModalUpdate'
  | 'phoneModalClose'

export const actions = {
  questionCTA: 'CTA Questões',
  mockCTA: 'CTA Simulados',
  classCTA: 'CTA Turmas',
  freeSevenQuestionsModalCTA: 'CTA 70% de acerto',
}

export default class Tracking extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column({ isPrimary: true })
  public id: number

  @column()
  public clientId: string

  @belongsTo(() => Client)
  public client: BelongsTo<typeof Client>

  @column()
  public action: Actions

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime
}
