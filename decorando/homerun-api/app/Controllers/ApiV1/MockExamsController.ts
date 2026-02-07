import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import MockExam from 'App/Models/MockExam'
import {
  MockExamsPaginateValidator,
  MockExamsStoreValidator,
  MockExamsUpdateValidator,
} from 'App/Validators/mocks/MockExamsValidator'

export default class MockExamsController {
  public async index({ response, request }: HttpContextContract) {
    const { page, limit, categoryId, search } = await request.validate(MockExamsPaginateValidator)

    const mocks = await MockExam.query()
      .where('categoryId', categoryId)
      .if(search, (builder) => builder.whereILike('name', `%${search!}%`))
      .paginate(page, limit)

    return response.ok(mocks)
  }

  public async store({ response, request }: HttpContextContract) {
    const { name, classIds, categoryId } = await request.validate(MockExamsStoreValidator)

    const position = await MockExam.query().count('* as total')
    const mockExam = await MockExam.create({
      position: position[0].$extras.total + 1,
      categoryId,
      name,
    })
    mockExam.related('classes').sync(classIds)
    return response.ok(mockExam)
  }

  public async show({ response, request }: HttpContextContract) {
    const { id } = request.params()

    const mockExam = await MockExam.query().preload('classes').where('id', id).firstOrNotFound()

    return response.ok(mockExam)
  }

  public async update({ response, request }: HttpContextContract) {
    const { id } = await request.params()
    const { name, classIds } = await request.validate(MockExamsUpdateValidator)

    const mockExam = await MockExam.query().where('id', id).firstOrNotFound()

    await mockExam.merge({ name }).save()
    mockExam.related('classes').sync(classIds)
    return response.ok(mockExam)
  }

  public async destroy({ response, request }: HttpContextContract) {
    const { id } = request.params()

    const mockExam = await MockExam.query().where('id', id).firstOrNotFound()

    await mockExam.delete()

    return response.noContent()
  }
}
