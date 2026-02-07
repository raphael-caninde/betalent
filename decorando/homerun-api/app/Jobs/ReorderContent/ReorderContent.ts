import { JobContract } from '@ioc:Rocketseat/Bull'
import Content from 'App/Models/Content'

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

export default class ReorderContent implements JobContract {
  public key = 'ReorderContent'

  public async handle(job: any) {
    const {
      data: { moduleId, position },
    } = job

    const contents = await Content.query()
      .where('module_id', moduleId)
      .andWhere('position', '>', position)
      .orderBy('position', 'asc')

    const contentArray: Array<object> = contents.map((content) => {
      const position = content.position - 1
      return {
        id: content.id,
        contentId: content.moduleId,
        position: position,
      }
    })

    Content.updateOrCreateMany('id', contentArray)
    return 'Matters reordered'
  }
}
