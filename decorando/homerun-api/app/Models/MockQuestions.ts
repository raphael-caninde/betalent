import { BaseModel, column, HasMany, hasMany } from '@ioc:Adonis/Lucid/Orm'
import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'
import MockExam from './MockExam'
import MockResponses from './MockResponses'

export default class MockQuestions extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  public static table = 'mock_questions'

  @column({ isPrimary: true })
  public id: number

  @column()
  public mockId: number

  @column()
  public questionId: number

  @column()
  public position: number

  @hasMany(() => MockExam, {
    localKey: 'mockId',
    foreignKey: 'id',
  })
  public mockExams: HasMany<typeof MockExam>

  @hasMany(() => MockResponses, {
    foreignKey: 'questionId',
  })
  public mockResponses: HasMany<typeof MockResponses>
}
