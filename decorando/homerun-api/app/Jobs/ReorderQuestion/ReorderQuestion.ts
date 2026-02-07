import { JobContract } from '@ioc:Rocketseat/Bull'
import QuestionSubMatter from 'App/Models/QuestionSubMatter'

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

export default class ReorderQuestion implements JobContract {
  public key = 'ReorderQuestion'

  public async handle(job) {
    const {
      data: { submatterId, position },
    } = job

    const questionSubMatters = await QuestionSubMatter.query() // TODO 1: use relations
      .where('sub_matter_id', submatterId)
      .andWhere('position', '>', position)
      .orderBy('position', 'asc')

    const questionSubMatterArray: Array<object> = questionSubMatters.map((questionSubMatter) => {
      const position = questionSubMatter.position - 1
      return {
        id: questionSubMatter.id,
        questionId: questionSubMatter.questionId,
        subMatterId: questionSubMatter.subMatterId,
        position: position,
      }
    })

    QuestionSubMatter.updateOrCreateMany('id', questionSubMatterArray)
    return 'Questions reordered'
  }
}
