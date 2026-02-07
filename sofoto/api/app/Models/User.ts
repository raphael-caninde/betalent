import Hash from '@ioc:Adonis/Core/Hash'
import {
  BaseModel,
  BelongsTo,
  HasMany,
  beforeSave,
  belongsTo,
  column,
  hasMany,
} from '@ioc:Adonis/Lucid/Orm'
import { DateTime } from 'luxon'

import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'

import Image from './Image'
import Team from './Team'
import UserApiToken from './UserApiToken'

export const role = ['master', 'admin', 'photographer'] as const

export type Role = (typeof role)[number]

export default class User extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column({ isPrimary: true })
  public id: number

  @column()
  public teamId: number

  @belongsTo(() => Team, {
    foreignKey: 'teamId',
  })
  public team: BelongsTo<typeof Team>

  @column()
  public name: string

  @column()
  public email: string

  @column({ serializeAs: null })
  public password: string

  @column()
  public profilePicture: string

  @column()
  public rememberMeToken: string | null

  @column()
  public role: Role

  @column()
  public isActive: boolean

  @column()
  public camera: string | null

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime

  @hasMany(() => Image, {
    foreignKey: 'ownerId',
  })
  public images: HasMany<typeof Image>

  @hasMany(() => UserApiToken)
  public tokens: HasMany<typeof UserApiToken>

  @beforeSave()
  public static async hashPassword(user: User) {
    if (user.$dirty.password) {
      user.password = await Hash.make(user.password)
    }
  }
}
