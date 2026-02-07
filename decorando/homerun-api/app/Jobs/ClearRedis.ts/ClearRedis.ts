import Redis from '@ioc:Adonis/Addons/Redis'
import { JobContract } from '@ioc:Rocketseat/Bull'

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

export default class ClearRedis implements JobContract {
  public key = 'ClearRedis'

  public async handle() {
    const keys = await Redis.keys('*_*correct*')

    for await (const key of keys) {
      await Redis.del(key)
    }
  }
}
