import { JobContract } from '@ioc:Rocketseat/Bull'
import Question from 'App/Models/Question'
import { setNewQuestionSubMatter } from 'App/Repositories/Admin/QuestionRepository'
import Filter from 'App/Models/Filter'
import { CreateThread, GenerateQuestions } from 'App/utils/OpenAi'
/*
|--------------------------------------------------------------------------
| Job setup
|--------------------------------------------------------------------------
|
| This is the basic setup for creating a job, but you can override
| some settings.
|
| You can get more details by looking at the bullmq documentation.
| https://docs.bullmq.io/
*/

export default class GenerateQuestion implements JobContract {
  public key = 'GenerateQuestion'

  public async handle(job) {
    try {
      const { data } = job

      const threadId = await CreateThread({
        prompt: '',
        fileId: data.fileId,
        quantity: data.quantity,
      })

      const questions = await GenerateQuestions(threadId)
      console.log(questions)
      for await (const question of questions) {
        const newQuestion = await Question.create({
          title: question.title,
          description: question.question,
          explanation: question.explanation,
          isTrue: question.answer,
          userId: data.userId,
          isAccepted: false,
          iaGenerated: true,
        })

        const filters: Array<number> = [
          ...(data.yearIds || []),
          ...(data.positionIds || []),
          ...(data.juryIds || []),
          ...(data.institutionIds || []),
          ...(data.articleIds || []),
        ]

        const questionSubMatterInsertArray: Array<object> = await setNewQuestionSubMatter(
          data.submatterIds
        )

        questionSubMatterInsertArray.forEach((element) => {
          newQuestion.related('subMatters').attach({
            [element['subMatter']]: { position: element['position'] },
          })
        })

        const questionFilters = await Filter.query().whereIn('id', filters)

        await newQuestion.related('filters').createMany(questionFilters)
      }

      // await Drive.use('temp').delete(data.fileName)
    } catch (e) {
      console.log(e)
    }
  }
}
