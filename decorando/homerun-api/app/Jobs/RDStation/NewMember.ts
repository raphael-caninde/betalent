/* eslint-disable camelcase */
import { JobContract, JobsOptions } from '@ioc:Rocketseat/Bull'
import { addContact } from 'App/utils/RdStation'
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

export default class NewMember implements JobContract {
  public key = 'RDStationNewMember'
  public options: JobsOptions = {
    attempts: 3,
    delay: 1000,
    removeOnComplete: 10000,
  }
  public async handle(job: {
    data: { name: string; email: string; interest: string; phone: string }
  }) {
    const {
      data: { name, email, interest, phone },
    } = job

    const firstName = name.split(' ')[0]

    await addContact(firstName, email, interest, phone)
  }
}
