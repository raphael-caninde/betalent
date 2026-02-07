import { JobContract } from '@ioc:Rocketseat/Bull'
import Discipline from 'App/Models/Discipline'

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

export default class ReorderDiscipline implements JobContract {
  public key = 'ReorderDiscipline'

  public async handle(job) {
    const {
      data: { position },
    } = job

    const disciplines = await Discipline.query()
      .where('position', '>', position)
      .orderBy('position', 'asc')

    const disciplineArray: Array<object> = disciplines.map((discipline) => {
      const position = discipline.position - 1
      return {
        id: discipline.id,
        position: position,
      }
    })

    Discipline.updateOrCreateMany('id', disciplineArray)
    return 'Discipline reordered'
  }
}
