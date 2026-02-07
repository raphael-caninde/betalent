import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Question from 'App/Models/Question'
import { StoreValidator } from 'App/Validators/ApiV1/AI/Question/Validator'
import { AdminPaginateValidator } from 'App/Validators/admins/AdminValidator'

export default class QuestionsController {
  public async index({ response, request }: HttpContextContract) {
    const { page, limit } = await request.validate(AdminPaginateValidator)

    const questions = await Question.query()
      .where('iaGenerated', true)
      .where('isAccepted', false)
      .whereNull('reasonRefused')
      .paginate(page, limit)

    return response.ok(questions)
  }

  public async store({ response, request }: HttpContextContract) {
    const { isApproved, refuseReason, questionIds } = await request.validate(StoreValidator)

    for await (const questionId of questionIds) {
      const question = await Question.query().where('id', questionId).firstOrNotFound()
      await question
        .merge({
          isAccepted: isApproved,
          reasonRefused: refuseReason,
        })
        .save()
    }

    return response.noContent()
  }
}
