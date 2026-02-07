import { JobContract } from '@ioc:Rocketseat/Bull'
import Matter from 'App/Models/Matter'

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

export default class ReorderMatter implements JobContract {
  public key = 'ReorderMatter'

  public async handle(job: any) {
    const {
      data: { disciplineId, position },
    } = job

    const matters = await Matter.query()
      .where('discipline_id', disciplineId)
      .andWhere('position', '>', position)
      .orderBy('position', 'asc')

    const matterArray: Array<object> = matters.map((matter) => {
      const position = matter.position - 1
      return {
        id: matter.id,
        matterId: matter.disciplineId,
        position: position,
      }
    })

    Matter.updateOrCreateMany('id', matterArray)
    return 'Matters reordered'
  }
}
