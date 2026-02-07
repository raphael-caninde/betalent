import { JobContract, JobsOptions } from '@ioc:Rocketseat/Bull'
import Drive from '@ioc:Adonis/Core/Drive'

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

export default class PdfExcludePdf implements JobContract {
  public key = 'ExcludePdf'
  public options: JobsOptions = {
    removeOnComplete: 10000,
  }
  public async handle(job: { data: string }) {
    const { data } = job

    await Drive.use('temp').delete(data)
    return 'deletado ' + data
  }
}
