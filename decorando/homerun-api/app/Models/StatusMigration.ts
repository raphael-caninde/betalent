import { DateTime } from 'luxon'
import { BaseModel, BelongsTo, belongsTo, column } from '@ioc:Adonis/Lucid/Orm'
import Client from './Client'
import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'
import { beforeSave } from '@ioc:Adonis/Lucid/Orm'

export default class StatusMigration extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column({ isPrimary: true })
  public clientId: string

  @belongsTo(() => Client)
  public client: BelongsTo<typeof Client>

  @column()
  public status: string

  @column()
  public info: string

  @column()
  public exception: string

  @column()
  public startedAt: Date | string | DateTime

  @column()
  public finishedAt: Date | string | DateTime

  @beforeSave()
  public static async limitErrLength(statusMigration: StatusMigration) {
    if (statusMigration.$dirty.exception) {
      const maxLength = 65535
      const error =
        String(statusMigration.$dirty.exception).length > maxLength
          ? String(statusMigration.$dirty.exception).substring(0, maxLength - 3) + '...'
          : String(statusMigration.$dirty.exception)

      statusMigration.exception = error
    }
  }
}
