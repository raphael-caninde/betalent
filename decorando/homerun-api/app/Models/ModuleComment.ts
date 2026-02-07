import { DateTime } from 'luxon'
import { BaseModel, BelongsTo, belongsTo, column } from '@ioc:Adonis/Lucid/Orm'
import Client from './Client'
import Content from './Content'
import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'

export default class ModuleComment extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column({ isPrimary: true })
  public id: number

  @column()
  public clientId: string

  @belongsTo(() => Client)
  public client: BelongsTo<typeof Client>

  @column()
  public contentId: number

  @belongsTo(() => Content)
  public content: BelongsTo<typeof Content>

  @column()
  public text: string

  @column()
  public response: string

  @column()
  public isReaded: boolean

  @column()
  public isApproved: boolean

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime

  public serializeExtras() {
    const toSerialize = {}

    toSerialize['moduleId'] = this.$extras.content ?? this.$extras.content

    return toSerialize
  }
}
