import { DateTime } from 'luxon'
import {
  BaseModel,
  BelongsTo,
  belongsTo,
  column,
  ManyToMany,
  manyToMany,
} from '@ioc:Adonis/Lucid/Orm'
import Question from './Question'
import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'
import Matter from './Matter'

export default class SubMatter extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column({ isPrimary: true })
  public id: number

  @column()
  public name: string

  @column()
  public position: number

  @column()
  public matterId: number

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime

  public serializeExtras() {
    const toSerialize = {}

    toSerialize['questionCount'] = this.$extras.questionCount ?? this.$extras.questionCount

    return toSerialize
  }

  @belongsTo(() => Matter)
  public matter: BelongsTo<typeof Matter>

  @manyToMany(() => Question, {
    pivotTable: 'question_sub_matters',
    pivotColumns: ['position'],
    pivotTimestamps: true,
  })
  public question: ManyToMany<typeof Question>
}
