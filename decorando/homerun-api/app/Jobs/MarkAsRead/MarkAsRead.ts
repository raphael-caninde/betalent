import { JobContract } from '@ioc:Rocketseat/Bull'
import ModuleComment from 'App/Models/ModuleComment'
import ModuleError from 'App/Models/ModuleError'
import QuestionComment from 'App/Models/QuestionComment'
import QuestionError from 'App/Models/QuestionError'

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

export default class MarkAsRead implements JobContract {
  public key = 'MarkAsRead'

  public async handle(job) {
    const {
      data: { type },
    } = job

    async function ReadQuestionErrors() {
      await QuestionError.query()
        .where('isReaded', false)
        .orWhereNull('isReaded')
        .update({ isReaded: true })
    }
    async function ReadQuestionComments() {
      await QuestionComment.query()
        .where('isReaded', false)
        .orWhereNull('isReaded')
        .update({ isReaded: true })
    }
    async function ReadModuleComments() {
      await ModuleComment.query()
        .where('isReaded', false)
        .orWhereNull('isReaded')
        .update({ isReaded: true })
    }
    async function ReadModuleErrors() {
      await ModuleError.query()
        .where('isReaded', false)
        .orWhereNull('isReaded')
        .update({ isReaded: true })
    }

    const functions = {
      QuestionComment: () => ReadQuestionComments(),
      QuestionError: () => ReadQuestionErrors(),
      ModuleComment: () => ReadModuleComments(),
      ModuleError: () => ReadModuleErrors(),
    }

    await functions[type]()

    return `All ${type} are been readed!`
  }
}
