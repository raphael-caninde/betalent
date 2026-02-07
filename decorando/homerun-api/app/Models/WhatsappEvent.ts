import { DateTime } from 'luxon'
import { BaseModel, beforeCreate, column } from '@ioc:Adonis/Lucid/Orm'
import { v4 as uuid } from 'uuid'
import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'

export default class WhatsappEvent extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column({ isPrimary: true })
  public id: string

  @column()
  public whatsappClientId: string | null

  @column()
  public webhookData: string

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime

  @beforeCreate()
  public static async createUUID(whatsappEvent: WhatsappEvent) {
    whatsappEvent.id = uuid()
  }
}
