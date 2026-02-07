import BaseSeeder from '@ioc:Adonis/Lucid/Seeder'
import QuestionError from 'App/Models/QuestionError'

export default class extends BaseSeeder {
  public async run() {
    const questionsError = await QuestionError.query()

    const repeatedColumns = ['question_id', 'client_id', 'text']

    const isUniqueQuestionError = (questionError: QuestionError) => {
      const repeatedQuestionError = questionsError.filter((questionErrorToCompare) => {
        return repeatedColumns.every((column) => {
          return questionErrorToCompare[column] === questionError[column]
        })
      })
      return repeatedQuestionError.length === 1
    }

    const repeatedQuestionsError = questionsError.filter(
      (questionError) => !isUniqueQuestionError(questionError)
    )

    const leaveOnceRepeatedQuestionError = (questionError: QuestionError) => {
      const repeatedQuestionError = questionsError.filter((questionErrorToCompare) => {
        return repeatedColumns.every((column) => {
          return questionErrorToCompare[column] === questionError[column]
        })
      })
      return repeatedQuestionError[0].id === questionError.id
    }

    const questionsErrorToDestroy = repeatedQuestionsError.filter(
      (questionError) => !leaveOnceRepeatedQuestionError(questionError)
    )

    await QuestionError.query()
      .whereIn(
        'id',
        questionsErrorToDestroy.map((q) => q.id)
      )
      .delete()
  }
}
