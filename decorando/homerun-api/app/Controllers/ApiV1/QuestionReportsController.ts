import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Database from '@ioc:Adonis/Lucid/Database'
import Admin from 'App/Models/Admin'
import QuestionReportValidator from 'App/Validators/questionReport/QuestionReportValidator'

export default class QuestionReportsController {
  public async index({ auth, response, request }: HttpContextContract) {
    try {
      const user = auth.user

      if (!user) {
        return response.unauthorized({ message: 'Usuário não autenticado' })
      }

      const { startDate, endDate } = await request.validate(QuestionReportValidator)

      const query = await Admin.query().withCount(`questions`, (builder) =>
        builder
          .if(startDate, (builderDate) =>
            builderDate.where(
              Database.raw('DATE(created_at)'),
              '>=',
              startDate!.toFormat('yyyy-MM-dd')
            )
          )
          .if(endDate, (builderDate) =>
            builderDate.where(
              Database.raw('DATE(created_at)'),
              '<=',
              endDate!.toFormat('yyyy-MM-dd')
            )
          )
      )

      return response.ok(
        query.map((user) => ({ ...user.serialize(), questions: user.$extras.questions_count }))
      )
    } catch (error) {
      console.error(error)
      return response.status(500).send({ message: 'Ocorreu um erro interno no servidor' })
    }
  }
}
