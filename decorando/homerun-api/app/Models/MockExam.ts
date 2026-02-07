import {
  BaseModel,
  belongsTo,
  BelongsTo,
  column,
  HasMany,
  hasMany,
  ManyToMany,
  manyToMany,
} from '@ioc:Adonis/Lucid/Orm'
import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'
import { DateTime } from 'luxon'
import Class from './Class'
import MockCategories from './MockCategories'
import MockResolution from './MockResolution'
import Question from './Question'

export default class MockExam extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column({ isPrimary: true })
  public id: number

  @column({})
  public categoryId: number

  @column({})
  public name: string

  @column()
  public position: number

  @belongsTo(() => MockCategories, {
    foreignKey: 'categoryId',
  })
  public category: BelongsTo<typeof MockCategories>

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime

  @manyToMany(() => Question, {
    pivotTable: 'mock_questions',
    pivotForeignKey: 'mock_id',
    localKey: 'id',
    pivotRelatedForeignKey: 'question_id',
    pivotColumns: ['position'],
    pivotTimestamps: true,
  })
  public questions: ManyToMany<typeof Question>

  @manyToMany(() => Class, {
    pivotTable: 'class_mocks',
    localKey: 'id',
    pivotForeignKey: 'mock_id',
    pivotRelatedForeignKey: 'class_id',
  })
  public classes: ManyToMany<typeof Class>

  @hasMany(() => MockResolution, {
    foreignKey: 'mockId',
  })
  public mockResolution: HasMany<typeof MockResolution>
}
