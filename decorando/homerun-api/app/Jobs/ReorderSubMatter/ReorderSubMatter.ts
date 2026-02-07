import { JobContract } from '@ioc:Rocketseat/Bull'
import SubMatter from 'App/Models/SubMatter'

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

export default class ReorderSubMatter implements JobContract {
  public key = 'ReorderSubMatter'

  public async handle(job: any) {
    const {
      data: { matterId, position },
    } = job

    const subMatters = await SubMatter.query()
      .where('matter_id', matterId)
      .andWhere('position', '>', position)
      .orderBy('position', 'asc')

    const subMatterArray: Array<object> = subMatters.map((subMatter) => {
      const position = subMatter.position - 1
      return {
        id: subMatter.id,
        matterId: subMatter.matterId,
        position: position,
      }
    })

    SubMatter.updateOrCreateMany('id', subMatterArray)
    return 'Sub Matters reordered'
  }
}
