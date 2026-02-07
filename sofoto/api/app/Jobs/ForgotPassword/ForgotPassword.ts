import { JobContract, JobsOptions } from '@ioc:Rocketseat/Bull'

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

export default class ForgotPassword implements JobContract {
  public key = 'ForgotPassword'

  public options: JobsOptions = {
    removeOnComplete: 1000,
  }

  public async handle() {
    // const { data } = job
    // Do somethign with you job data
  }
}
