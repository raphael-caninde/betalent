import { JobContract } from '@ioc:Rocketseat/Bull'
import MockQuestions from 'App/Models/MockQuestions'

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

export default class ReorderMockExam implements JobContract {
  public key = 'ReorderMockExam'

  public async handle(job) {
    const {
      data: { mockExamId, position },
    } = job
    const mockQuestions = await MockQuestions.query() // TODO 1: use relations
      .where('mock_id', mockExamId)
      .andWhere('position', '>', position)
      .orderBy('position', 'asc')

    const mockQuestionsArray: Array<object> = mockQuestions.map((questionSubMatter) => {
      const position = questionSubMatter.position - 1
      return {
        id: questionSubMatter.id,
        questionId: questionSubMatter.questionId,
        mockId: questionSubMatter.mockId,
        position: position,
      }
    })

    MockQuestions.updateOrCreateMany('id', mockQuestionsArray)
    return `Questions of mock ${mockExamId} reordered`
  }
}
