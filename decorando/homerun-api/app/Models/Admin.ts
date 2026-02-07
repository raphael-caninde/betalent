import { DateTime } from 'luxon'
import {
  BaseModel,
  beforeCreate,
  beforeSave,
  column,
  HasMany,
  hasMany,
  ManyToMany,
  manyToMany,
} from '@ioc:Adonis/Lucid/Orm'
import Hash from '@ioc:Adonis/Core/Hash'
import { v4 as uuid } from 'uuid'
import Role from './Role'
import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'
import Question from './Question'

export default class Admin extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column({ isPrimary: true })
  public id: string

  @column()
  public name: string

  @column()
  public email: string

  @column({ serializeAs: null })
  public password: string

  @column()
  public imageUrl: string

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime

  @manyToMany(() => Role, {
    pivotTable: 'admin_roles',
  })
  public roles: ManyToMany<typeof Role>

  @beforeSave()
  public static async hashPassword(admin: Admin) {
    if (admin.$dirty.password) {
      admin.password = await Hash.make(admin.password)
    }
  }

  @beforeSave()
  public static async normalizeEmail(admin: Admin) {
    if (admin.$dirty.email) {
      admin.email = (admin.$dirty.email as string).toLowerCase().trim()
    }
  }

  @beforeCreate()
  public static async createUUID(admin: Admin) {
    admin.id = uuid()
  }

  @hasMany(() => Question, {
    foreignKey: 'userId',
  })
  public questions: HasMany<typeof Question>

  public serializeExtras = true
}
