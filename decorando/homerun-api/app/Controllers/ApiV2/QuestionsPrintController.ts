import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Question from 'App/Models/Question'
import { IndexValidator } from 'App/Validators/questionPrint/Validator'

export default class QuestionsPrintController {
  public async store({ request, response }: HttpContextContract) {
    const { questions } = await request.validate(IndexValidator)

    const printQuestions = await Question.query().whereIn('id', questions)

    return response.ok(printQuestions)
  }
}
