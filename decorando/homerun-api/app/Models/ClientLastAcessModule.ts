import { DateTime } from 'luxon'
import { BaseModel, BelongsTo, belongsTo, column } from '@ioc:Adonis/Lucid/Orm'
import Module from './Module'
import Client from './Client'

export default class ClientLastAccessModule extends BaseModel {
  @column({ isPrimary: true })
  public id: number

  @column()
  public clientId: string

  @belongsTo(() => Client)
  public client: BelongsTo<typeof Client>

  @column()
  public moduleId: number

  @belongsTo(() => Module)
  public module: BelongsTo<typeof Module>

  @column()
  public lastAccess: DateTime | string

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime
}
