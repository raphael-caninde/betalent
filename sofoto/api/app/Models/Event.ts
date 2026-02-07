import { slugify } from '@ioc:Adonis/Addons/LucidSlugify'
import { BaseModel, BelongsTo, HasMany, belongsTo, column, hasMany } from '@ioc:Adonis/Lucid/Orm'
import { DateTime } from 'luxon'

import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'

import Image from './Image'
import Team from './Team'
import ViewTotalSoldByTeam from './ViewTotalSoldByTeam'

export type EventTypes = 'primary' | 'secondary'

export default class Event extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column({ isPrimary: true })
  public id: number

  @column()
  @slugify({
    strategy: 'dbIncrement',
    fields: ['title'],
  })
  public slug: string

  @column()
  public teamId: number

  @belongsTo(() => Team, {
    foreignKey: 'teamId',
  })
  public team: BelongsTo<typeof Team>

  @column()
  public eventId: number

  @belongsTo(() => Event, {})
  public primaryEvent: BelongsTo<typeof Event>

  @column()
  public isPublished: boolean

  @column()
  public title: string

  @column()
  public type: EventTypes

  @column()
  public eventBanner: string | null

  @column()
  public eventStart: string

  @column()
  public eventEnd: string

  @column()
  public eventAddress: string

  @column.date()
  public occurredAt: DateTime

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime

  @hasMany(() => Image)
  public images: HasMany<typeof Image>

  @hasMany(() => Event)
  public secondaryEvents: HasMany<typeof Event>

  @hasMany(() => ViewTotalSoldByTeam)
  public totalSoldByTeam: HasMany<typeof ViewTotalSoldByTeam>
}
