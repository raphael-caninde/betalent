import BaseSeeder from '@ioc:Adonis/Lucid/Seeder'
import QuestionError from 'App/Models/QuestionError'

export default class extends BaseSeeder {
  public async run() {
    const questionsErrorWithProblem = await QuestionError.query()
      .where('question_id', 30)
      .whereNotNull('app_version')

    for (const questionError of questionsErrorWithProblem) {
      questionError.questionId = Number(questionError.appVersion)
      // @ts-ignore -> Is nullable
      questionError.appVersion = null
      await questionError.save()
    }
  }
}
