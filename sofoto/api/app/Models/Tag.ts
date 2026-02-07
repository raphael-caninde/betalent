import {
  BaseModel,
  BelongsTo,
  HasMany,
  ManyToMany,
  belongsTo,
  column,
  hasMany,
  manyToMany,
} from '@ioc:Adonis/Lucid/Orm'
import { DateTime } from 'luxon'

import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'

import Image from './Image'
import Team from './Team'

export const type = ['mainType', 'subType', 'generic', 'color'] as const

export type Type = (typeof type)[number]

export default class Tag extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column({ isPrimary: true })
  public id: number

  @column()
  public parentId: number

  @belongsTo(() => Tag, {
    foreignKey: 'parentId',
  })
  public parent: BelongsTo<typeof Tag>

  @column()
  public title: string

  @column()
  public type: Type

  @column()
  public teamId: number

  @belongsTo(() => Team, {
    foreignKey: 'teamId',
  })
  public team: BelongsTo<typeof Team>

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime

  @manyToMany(() => Image, {
    pivotTable: 'tag_images',
  })
  public images: ManyToMany<typeof Image>

  @hasMany(() => Tag, {
    foreignKey: 'parentId',
  })
  public children: HasMany<typeof Tag>
}
