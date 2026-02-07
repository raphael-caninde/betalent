import { DateTime } from 'luxon'
import {
  afterCreate,
  BaseModel,
  beforeCreate,
  beforeSave,
  column,
  HasMany,
  hasMany,
  HasOne,
  hasOne,
  ManyToMany,
  manyToMany,
} from '@ioc:Adonis/Lucid/Orm'
import { v4 as uuid } from 'uuid'
import Address from './Address'
import ClientFilter from './ClientFilter'
import GeneralRanking from './GeneralRanking'
import Question from './Question'
import Hash from '@ioc:Adonis/Core/Hash'
import Class from 'App/Models/Class'
import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'
import ClientLogin from './ClientLogin'
import ClassClient from './ClassClient'
import MockResponses from './MockResponses'
import StatusMigration from './StatusMigration'
import RankingTracking from './RankingTracking'
import ClientLog from './ClientLog'
import Tracking from './Tracking'
import Module from './Module'
import PopupsTrackings from './PopupsTrackings'

export default class Client extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  public serializeExtras = true

  @column({ isPrimary: true })
  public id: string

  @column()
  public name: string

  @column()
  public birthdate: string

  @column()
  public email: string

  @column({ serializeAs: null })
  public password: string

  @column()
  public cpfCnpj: string | null = null

  @column()
  public phone: string | null = null

  @column()
  public whatsapp: string | null = null

  @column()
  public imageUrl: string | null = null

  @column()
  public migrated: boolean

  @column({ serializeAs: null })
  public code: string | null = null

  @column()
  public tokenMigration: string | null = null

  @column.date({ serializeAs: null })
  public appFreeAccess: DateTime

  @column()
  public interest: string

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime

  @beforeSave()
  public static async hashPassword(client: Client) {
    if (client.$dirty.password) {
      client.password = await Hash.make(client.password)
    }
  }

  @beforeCreate()
  public static async createUUID(client: Client) {
    client.id = uuid()
  }

  @afterCreate()
  public static async createUserRanking(client: Client) {
    await GeneralRanking.create({
      clientId: client.id,
      totalResponses: 0,
    })
  }

  @afterCreate()
  public static async createUserAddress(client: Client) {
    await Address.create({
      clientId: client.id,
    })
  }

  @hasOne(() => Address, {
    serializeAs: 'address',
    localKey: 'id',
    foreignKey: 'clientId',
  })
  public clientAddress: HasOne<typeof Address>

  @hasMany(() => ClientFilter, {
    localKey: 'id',
    foreignKey: 'clientId',
  })
  public clientFilters: HasMany<typeof ClientFilter>

  @hasOne(() => GeneralRanking, {
    localKey: 'id',
    foreignKey: 'clientId',
  })
  public clientRanking: HasOne<typeof GeneralRanking>

  @hasMany(() => Question, {
    localKey: 'id',
    foreignKey: 'clientId',
  })
  public clientQuestions: HasMany<typeof Question>

  @hasMany(() => ClassClient)
  public clientClasses: HasMany<typeof ClassClient>

  @manyToMany(() => Class, {
    pivotTable: 'class_clients',
    pivotColumns: ['expiration_date', 'is_lifetime', 'created_at', 'updated_at'],
  })
  public classes: ManyToMany<typeof Class>

  @manyToMany(() => Question, {
    pivotTable: 'question_comments',
    pivotColumns: ['text', 'is_readed', 'is_accepted'],
    pivotTimestamps: true,
  })
  public questionComments: ManyToMany<typeof Question>

  @manyToMany(() => Question, {
    pivotTable: 'question_reminders',
    pivotColumns: ['client_id'],
    pivotTimestamps: true,
  })
  public questionReminders: ManyToMany<typeof Question>

  @manyToMany(() => Question, {
    pivotTable: 'question_errors',
    pivotColumns: ['text', 'is_readed', 'is_corrected', 'answer', 'app_version', 'os_version'],
    pivotTimestamps: true,
  })
  public questionErrors: ManyToMany<typeof Question>

  @hasMany(() => ClientLogin)
  public logins: HasMany<typeof ClientLogin>

  @hasMany(() => StatusMigration)
  public migrationStatus: HasMany<typeof StatusMigration>

  @hasMany(() => MockResponses, {
    foreignKey: 'resolutionId',
  })
  public mockResponses: HasMany<typeof MockResponses>

  @hasMany(() => RankingTracking)
  public rankingTracking: HasMany<typeof RankingTracking>

  @hasMany(() => PopupsTrackings)
  public popupTrackings: HasMany<typeof PopupsTrackings>

  @hasMany(() => ClientLog)
  public logs: HasMany<typeof ClientLog>

  @hasMany(() => Tracking)
  public trackingLogs: HasMany<typeof Tracking>

  @manyToMany(() => Module, {
    pivotTable: 'client_favorite_modules',
    pivotTimestamps: true,
  })
  public favoriteModules: ManyToMany<typeof Module>

  @manyToMany(() => Module, {
    pivotTable: 'client_last_access_modules',
    pivotTimestamps: true,
  })
  public accessedModules: ManyToMany<typeof Module>
}
