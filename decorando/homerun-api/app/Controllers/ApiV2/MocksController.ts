import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Client from 'App/Models/Client'
import MockExam from 'App/Models/MockExam'
import { validateAppAccess } from 'App/utils/AppAccessControl'
import { AllMockExamsPaginateValidator } from 'App/Validators/mocks/MockExamsValidator'

export default class MocksController {
  public async index({ response, request, auth }: HttpContextContract) {
    const { page, limit } = await request.validate(AllMockExamsPaginateValidator)
    const user = auth.user as Client

    const hasAccess = await validateAppAccess(user, request, response)
    if (!hasAccess) return

    const mockCount = await MockExam.query().count('* as count').first()
    const mocks = await MockExam.query().paginate(page ?? 1, limit ?? mockCount?.$extras.count)

    return response.ok(mocks)
  }
}
