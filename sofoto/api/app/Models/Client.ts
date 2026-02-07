import Hash from '@ioc:Adonis/Core/Hash'
import { string } from '@ioc:Adonis/Core/Helpers'
import {
  BaseModel,
  HasMany,
  HasOne,
  beforeCreate,
  beforeSave,
  column,
  hasMany,
  hasOne,
} from '@ioc:Adonis/Lucid/Orm'
import { DateTime } from 'luxon'

import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'

import ClientAddress from './ClientAddress'
import ClientApiToken from './ClientApiToken'
import Order from './Order'

export default class Client extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column({ isPrimary: true })
  public id: number

  @column()
  public name: string

  @column()
  public email: string

  @column({ serializeAs: null })
  public password: string

  @column()
  public profilePicture: string

  @column()
  public cpf: string | null

  @column()
  public bike: string | null

  @column()
  public telephone: string | null

  @column()
  public instagram: string | null

  @column()
  public mercadoPagoCustomerId: string

  @column()
  public mercadoPagoDefaultCardId: string

  @column()
  public superUser: boolean | null

  @column()
  public rememberMeToken: string | null

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime

  @hasMany(() => Order)
  public orders: HasMany<typeof Order>

  @hasOne(() => ClientAddress)
  public addresses: HasOne<typeof ClientAddress>

  @hasMany(() => ClientApiToken)
  public tokens: HasMany<typeof ClientApiToken>

  @beforeCreate()
  protected static async createClient(client: Client) {
    if (!client.$dirty.password) {
      client.merge({
        password: string.generateRandom(40),
      })
    }
  }

  @beforeSave()
  public static async hashPassword(client: Client) {
    if (client.$dirty.password) {
      client.password = await Hash.make(client.password)
    }
  }
}
