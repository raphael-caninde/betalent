import { DateTime } from 'luxon'
import {
  BaseModel,
  column,
  hasMany,
  HasMany,
  HasOne,
  hasOne,
  ManyToMany,
  manyToMany,
} from '@ioc:Adonis/Lucid/Orm'
import Module from 'App/Models/Module'
import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'
import ClassClient from './ClassClient'
import ClassCode from './ClassCode'
import Client from './Client'
import Announcement from './Announcement'

export default class Class extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()
  public serializeExtras = true

  @column({ isPrimary: true })
  public id: number

  @column()
  public name: string

  @column()
  public period: string

  @column()
  public pdf: boolean

  @column()
  public question: boolean

  @column()
  public general: boolean

  @column()
  public collaborative: boolean

  @column()
  public imageUrl: string

  @column()
  public description: string

  @column()
  public showExpiration: boolean

  @column()
  public expirationMessage: string

  @column()
  public isPaid: boolean

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime

  @manyToMany(() => Module, {
    pivotTable: 'class_modules',
  })
  public modules: ManyToMany<typeof Module>

  @hasMany(() => ClassClient)
  public clients: HasMany<typeof ClassClient>

  @hasMany(() => ClassCode)
  public codes: HasMany<typeof ClassCode>

  @hasOne(() => ClassClient)
  public classClient: HasOne<typeof ClassClient>

  @manyToMany(() => Client, {
    pivotTable: 'class_clients',
  })
  public classClients: ManyToMany<typeof Client>

  @hasMany(() => Announcement)
  public announcements: HasMany<typeof Announcement>
}
