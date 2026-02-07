import {
  BaseModel,
  belongsTo,
  BelongsTo,
  column,
  ManyToMany,
  manyToMany,
} from '@ioc:Adonis/Lucid/Orm'
import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'
import Announcement from './Announcement'
import Class from './Class'
import Client from './Client'

export default class Notification extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column({ isPrimary: true })
  public id: number

  @column({})
  public announcementId: number

  @column({})
  public classId: number | null

  @column({})
  public title: string

  @column({})
  public description: string

  @column({})
  public icon: string

  @belongsTo(() => Announcement)
  public announcement: BelongsTo<typeof Announcement>

  @belongsTo(() => Class)
  public class: BelongsTo<typeof Class>

  @manyToMany(() => Client, {
    pivotTable: 'client_readed_notifications',
  })
  public clientsReaded: ManyToMany<typeof Client>
}
